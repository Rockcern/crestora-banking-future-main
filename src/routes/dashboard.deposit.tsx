import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useSession, useProfile } from "@/lib/session";
import { money, timeAgo } from "@/lib/format";
import { Copy, ShieldAlert, Building2, Bitcoin, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/dashboard/deposit")({
  head: () => ({ meta: [{ title: "Deposit — Crestora Bank" }, { name: "robots", content: "noindex" }] }),
  component: Deposit,
});

interface Addr { id: string; asset: string; network: string; address: string; memo: string | null; min_deposit: number; required_confirmations: number; warning: string; }
interface Sub { id: string; asset: string; network: string; amount_sent: number; tx_hash: string | null; status: string; created_at: string; }

function Deposit() {
  const [tab, setTab] = useState<"fiat" | "crypto">("fiat");
  return (
    <DashboardShell title="Deposit">
      <div className="mb-6 inline-flex rounded-xl border border-hairline bg-card p-1">
        <button onClick={() => setTab("fiat")} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab==="fiat"?"bg-navy-deep text-white":"text-foreground/70"}`}>Deposit Fiat</button>
        <button onClick={() => setTab("crypto")} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab==="crypto"?"bg-navy-deep text-white":"text-foreground/70"}`}>Deposit Crypto</button>
      </div>
      {tab === "fiat" ? <FiatDeposit /> : <CryptoDeposit />}
    </DashboardShell>
  );
}

function FiatDeposit() {
  const { user } = useSession();
  const { profile } = useProfile(user);
  const bank = { name: "Crestora Bank, N.A.", routing: "021000021", account: profile?.account_number, ref: `CR-${(user?.id ?? "").slice(0,8).toUpperCase()}` };
  const copy = (v?: string) => { if (!v) return; navigator.clipboard.writeText(v); toast.success("Copied"); };
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", amount: "" });
  const [busy, setBusy] = useState(false);

  async function submitCard(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const digits = card.number.replace(/\D/g, "");
    if (digits.length < 12) return toast.error("Enter a valid card number");
    if (!/^\d{2}\s*\/\s*\d{2}$/.test(card.expiry)) return toast.error("Expiry format MM / YY");
    if (!/^\d{3,4}$/.test(card.cvv)) return toast.error("Invalid CVV");
    const amt = Number(card.amount);
    if (!amt || amt <= 0) return toast.error("Enter an amount");
    setBusy(true);
    const brand = digits.startsWith("4") ? "Visa" : digits.startsWith("5") ? "Mastercard" : digits.startsWith("3") ? "Amex" : "Card";
    const { error } = await supabase.from("card_deposit_submissions").insert({
      user_id: user.id, card_last4: digits.slice(-4), card_brand: brand, expiry: card.expiry, amount: amt, currency: "USD", status: "submitted",
    });
    if (!error) {
      await supabase.from("transactions").insert({
        user_id: user.id, type: "deposit" as any, direction: "credit" as any,
        amount: amt, description: `Card deposit · ${brand} •••• ${digits.slice(-4)}`, status: "pending" as any,
      });
    }
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Deposit submitted — pending 3D Secure verification.");
    setCard({ number: "", expiry: "", cvv: "", amount: "" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card-elevated p-6">
        <div className="flex items-center gap-2"><Building2 className="h-5 w-5 text-navy-deep" /><h3 className="font-display text-lg font-semibold text-foreground">Bank transfer</h3></div>
        <p className="mt-1 text-sm text-muted-foreground">Fund your account by sending a wire or ACH to your unique details below. Arrivals typically 1–2 business days.</p>
        <dl className="mt-5 divide-y divide-hairline rounded-2xl border border-hairline">
          {[["Beneficiary name", profile?.full_name],["Bank name", bank.name],["Routing number", bank.routing],["Account number", bank.account],["Reference code", bank.ref]].map(([k,v]) => (
            <div key={k as string} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="text-muted-foreground">{k}</span>
              <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                <span className="truncate">{v ?? "—"}</span>
                <button onClick={() => copy(v as string)} className="rounded p-1 hover:bg-accent"><Copy className="h-3.5 w-3.5" /></button>
              </span>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-accent/50 p-3 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-royal" /> Always include your reference code. Deposits without it may be delayed for review.
        </p>
      </div>
      <div className="card-elevated p-6">
        <h3 className="font-display text-lg font-semibold text-foreground">Debit card deposit</h3>
        <p className="mt-1 text-sm text-muted-foreground">Instant funding using a Visa or Mastercard. 1.5% processing fee applies. 3D Secure required.</p>
        <form onSubmit={submitCard} className="mt-5 grid gap-3">
          <div><Label className="text-xs">Card number</Label><Input value={card.number} onChange={e=>setCard(c=>({...c,number:e.target.value}))} className="mt-1 h-11" placeholder="•••• •••• •••• ••••" inputMode="numeric" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs">Expiry</Label><Input value={card.expiry} onChange={e=>setCard(c=>({...c,expiry:e.target.value}))} className="mt-1 h-11" placeholder="MM / YY" /></div>
            <div><Label className="text-xs">CVV</Label><Input value={card.cvv} onChange={e=>setCard(c=>({...c,cvv:e.target.value}))} className="mt-1 h-11" placeholder="•••" inputMode="numeric" /></div>
          </div>
          <div><Label className="text-xs">Amount (USD)</Label><Input value={card.amount} onChange={e=>setCard(c=>({...c,amount:e.target.value}))} className="mt-1 h-11" type="number" step="0.01" placeholder="0.00" /></div>
          <Button type="submit" disabled={busy} className="mt-1 h-11 bg-navy-deep text-white hover:bg-navy">{busy ? "Submitting…" : "Continue to 3D Secure"}</Button>
        </form>
      </div>
    </div>
  );
}

function CryptoDeposit() {
  const { user } = useSession();
  const [addresses, setAddresses] = useState<Addr[]>([]);
  const [asset, setAsset] = useState<string>("BTC");
  const [network, setNetwork] = useState<string>("");
  const [subs, setSubs] = useState<Sub[]>([]);
  const [form, setForm] = useState({ amount_sent: "", sender_address: "", tx_hash: "" });

  useEffect(() => {
    supabase.from("crypto_deposit_addresses").select("*").eq("is_active", true).then(({ data }) => setAddresses((data ?? []) as any));
    if (user) supabase.from("crypto_deposit_submissions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10).then(({ data }) => setSubs((data ?? []) as any));
  }, [user?.id]);

  const assetOptions = Array.from(new Set(addresses.map(a => a.asset)));
  const networkOptions = addresses.filter(a => a.asset === asset);
  const current = addresses.find(a => a.asset === asset && a.network === network) ?? networkOptions[0];
  useEffect(() => { if (networkOptions.length && !networkOptions.find(n => n.network === network)) setNetwork(networkOptions[0].network); }, [asset, addresses]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !current) return;
    if (!form.amount_sent || !form.tx_hash) return toast.error("Enter amount and transaction hash");
    const { error } = await supabase.from("crypto_deposit_submissions").insert({
      user_id: user.id, asset: current.asset, network: current.network, receiving_address: current.address,
      amount_sent: Number(form.amount_sent), sender_address: form.sender_address || null, tx_hash: form.tx_hash, status: "submitted",
    });
    if (error) return toast.error(error.message);
    toast.success("Deposit submitted. Our team will review shortly.");
    setForm({ amount_sent: "", sender_address: "", tx_hash: "" });
    const { data } = await supabase.from("crypto_deposit_submissions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10);
    setSubs((data ?? []) as any);
  }

  const qr = current ? `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(current.address)}` : "";

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2 rounded-xl bg-orange/10 p-3 text-xs text-orange">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Crypto is volatile and network transactions are irreversible. Always verify asset AND network before sending.
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="card-elevated p-6">
          <div className="flex items-center gap-2"><Bitcoin className="h-5 w-5 text-royal" /><h3 className="font-display text-lg font-semibold text-foreground">Deposit crypto</h3></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Asset</Label>
              <select value={asset} onChange={e => setAsset(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-hairline bg-card px-3 text-sm">
                {assetOptions.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Network</Label>
              <select value={network} onChange={e => setNetwork(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-hairline bg-card px-3 text-sm">
                {networkOptions.map(a => <option key={a.id} value={a.network}>{a.network}</option>)}
              </select>
            </div>
          </div>
          {current && (
            <div className="mt-5 rounded-2xl border border-hairline bg-accent/30 p-5">
              <div className="flex flex-col items-center gap-3">
                <img src={qr} alt="QR code" width={180} height={180} className="rounded-lg bg-white p-2" />
                <div className="w-full">
                  <p className="text-xs text-muted-foreground">Send only <b className="text-foreground">{current.asset}</b> on the <b className="text-foreground">{current.network}</b> network to this address.</p>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded bg-card px-3 py-2 text-xs">{current.address}</code>
                    <button onClick={() => { navigator.clipboard.writeText(current.address); toast.success("Address copied"); }} className="rounded-lg border border-hairline bg-card p-2"><Copy className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="grid w-full grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-hairline bg-card p-2"><p className="text-muted-foreground">Min deposit</p><p className="font-semibold text-foreground">{current.min_deposit} {current.asset}</p></div>
                  <div className="rounded-lg border border-hairline bg-card p-2"><p className="text-muted-foreground">Confirmations</p><p className="font-semibold text-foreground">{current.required_confirmations}</p></div>
                </div>
                <p className="mt-1 rounded-lg bg-orange/10 p-2 text-[11px] text-orange">{current.warning}</p>
              </div>
            </div>
          )}
        </div>

        <div className="card-elevated p-6">
          <h3 className="font-display text-lg font-semibold text-foreground">I have made this deposit</h3>
          <p className="mt-1 text-sm text-muted-foreground">After sending crypto, submit the details so we can credit your account.</p>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div><Label className="text-xs">Amount sent ({asset})</Label><Input required type="number" step="any" value={form.amount_sent} onChange={e => setForm(f => ({...f, amount_sent: e.target.value}))} className="mt-1 h-11" /></div>
            <div><Label className="text-xs">Sender wallet address / exchange</Label><Input value={form.sender_address} onChange={e => setForm(f => ({...f, sender_address: e.target.value}))} className="mt-1 h-11" placeholder="Optional" /></div>
            <div><Label className="text-xs">Transaction hash (TXID)</Label><Input required value={form.tx_hash} onChange={e => setForm(f => ({...f, tx_hash: e.target.value}))} className="mt-1 h-11" placeholder="0x…" /></div>
            <Button type="submit" className="h-11 w-full bg-navy-deep text-white hover:bg-navy">Submit deposit</Button>
          </form>
        </div>
      </div>

      <div className="card-elevated overflow-hidden">
        <div className="border-b border-hairline p-4"><h3 className="font-display text-base font-semibold text-foreground">Recent crypto deposits</h3></div>
        {subs.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">No submissions yet.</p>
        ) : (
          <ul className="divide-y divide-hairline text-sm">
            {subs.map(s => (
              <li key={s.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="truncate font-medium text-foreground">{s.amount_sent} {s.asset} · {s.network}</p><p className="truncate text-xs text-muted-foreground">{timeAgo(s.created_at)} · {s.tx_hash?.slice(0,16)}…</p></div>
                <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold capitalize text-foreground">{s.status.replace(/_/g," ")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
