import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useSession } from "@/lib/session";
import { money, timeAgo } from "@/lib/format";
import { AlertTriangle, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/dashboard/withdraw")({
  head: () => ({ meta: [{ title: "Withdraw — Crestora Bank" }, { name: "robots", content: "noindex" }] }),
  component: Withdraw,
});

function Withdraw() {
  const [tab, setTab] = useState<"fiat" | "crypto">("fiat");
  return (
    <DashboardShell title="Withdraw">
      <div className="mb-6 inline-flex rounded-xl border border-hairline bg-card p-1">
        <button onClick={() => setTab("fiat")} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab==="fiat"?"bg-navy-deep text-white":"text-foreground/70"}`}>Withdraw Fiat</button>
        <button onClick={() => setTab("crypto")} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab==="crypto"?"bg-navy-deep text-white":"text-foreground/70"}`}>Withdraw Crypto</button>
      </div>
      {tab === "fiat" ? <FiatWithdraw /> : <CryptoWithdraw />}
      <History />
    </DashboardShell>
  );
}

function useAccount() {
  const { user } = useSession();
  const [available, setAvailable] = useState(0);
  useEffect(() => {
    if (!user) return;
    supabase.from("accounts").select("available_balance").eq("user_id", user.id).maybeSingle().then(({ data }) => setAvailable(Number(data?.available_balance ?? 0)));
  }, [user?.id]);
  return { user, available };
}

function FiatWithdraw() {
  const { user, available } = useAccount();
  const [form, setForm] = useState({ recipient_label: "", recipient: "", amount: "", note: "", pin: "" });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const amt = Number(form.amount);
    if (!amt || amt <= 0) return toast.error("Enter a valid amount");
    if (amt > available) return toast.error("Amount exceeds available balance");
    if (!/^\d{4,6}$/.test(form.pin)) return toast.error("Enter your transaction PIN");
    setLoading(true);
    const { data: ok, error: pinErr } = await supabase.rpc("verify_pin", { _pin: form.pin });
    if (pinErr || !ok) { setLoading(false); return toast.error("Incorrect PIN"); }
    const { error } = await supabase.from("withdrawal_requests").insert({
      user_id: user.id, method: "fiat", asset: "USD", amount: amt, fee: 0,
      recipient: form.recipient, recipient_label: form.recipient_label || null, note: form.note || null,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Withdrawal submitted for review.");
    setForm({ recipient_label: "", recipient: "", amount: "", note: "", pin: "" });
  }

  return (
    <form onSubmit={submit} className="card-elevated grid gap-4 p-6 sm:grid-cols-2">
      <div className="sm:col-span-2 flex items-center justify-between rounded-xl bg-accent/50 px-4 py-3 text-sm">
        <span className="text-muted-foreground">Available balance</span>
        <span className="font-semibold text-foreground">{money(available)}</span>
      </div>
      <div><Label className="text-xs">Beneficiary name</Label><Input required value={form.recipient_label} onChange={e=>setForm(f=>({...f,recipient_label:e.target.value}))} className="mt-1 h-11" placeholder="e.g. Jane Doe" /></div>
      <div><Label className="text-xs">Account / IBAN</Label><Input required value={form.recipient} onChange={e=>setForm(f=>({...f,recipient:e.target.value}))} className="mt-1 h-11" placeholder="Account number" /></div>
      <div><Label className="text-xs">Amount (USD)</Label><Input required type="number" step="0.01" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} className="mt-1 h-11" /></div>
      <div><Label className="text-xs">Purpose / note</Label><Input value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))} className="mt-1 h-11" placeholder="Optional" /></div>
      <div className="sm:col-span-2">
        <Label className="text-xs">Transaction PIN</Label>
        <Input required inputMode="numeric" maxLength={6} type="password" value={form.pin} onChange={e=>setForm(f=>({...f,pin:e.target.value}))} className="mt-1 h-11" placeholder="6-digit PIN" />
      </div>
      <Button type="submit" disabled={loading} className="sm:col-span-2 h-11 bg-navy-deep text-white hover:bg-navy">{loading ? "Submitting…" : "Submit withdrawal"}</Button>
      <p className="sm:col-span-2 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-emerald" /> Withdrawals are held for compliance review before broadcast. ETA 1–2 business days.</p>
    </form>
  );
}

function CryptoWithdraw() {
  const { user, available } = useAccount();
  const [form, setForm] = useState({ asset: "USDT", network: "TRC-20", recipient: "", memo: "", amount: "", pin: "" });
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!form.recipient || !form.amount) return toast.error("Fill in address and amount");
    if (!/^\d{4,6}$/.test(form.pin)) return toast.error("Enter your transaction PIN");
    setLoading(true);
    const { data: ok } = await supabase.rpc("verify_pin", { _pin: form.pin });
    if (!ok) { setLoading(false); return toast.error("Incorrect PIN"); }
    const { error } = await supabase.from("withdrawal_requests").insert({
      user_id: user.id, method: "crypto", asset: form.asset, network: form.network, amount: Number(form.amount),
      fee: 0, recipient: form.recipient, memo: form.memo || null,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Crypto withdrawal submitted for review.");
    setForm({ ...form, recipient: "", memo: "", amount: "", pin: "" });
  }

  return (
    <form onSubmit={submit} className="card-elevated grid gap-4 p-6 sm:grid-cols-2">
      <div className="sm:col-span-2 flex items-start gap-2 rounded-xl bg-orange/10 p-3 text-xs text-orange">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Verify the address and network. Sending on the wrong network may result in permanent loss.
      </div>
      <div><Label className="text-xs">Asset</Label>
        <select value={form.asset} onChange={e=>setForm(f=>({...f,asset:e.target.value}))} className="mt-1 h-11 w-full rounded-md border border-hairline bg-card px-3 text-sm">
          {["USDT","USDC","BTC","ETH","SOL"].map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      <div><Label className="text-xs">Network</Label>
        <select value={form.network} onChange={e=>setForm(f=>({...f,network:e.target.value}))} className="mt-1 h-11 w-full rounded-md border border-hairline bg-card px-3 text-sm">
          {["ERC-20","TRC-20","BEP-20","Bitcoin","Solana","Polygon"].map(a => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2"><Label className="text-xs">Recipient wallet address</Label><Input required value={form.recipient} onChange={e=>setForm(f=>({...f,recipient:e.target.value}))} className="mt-1 h-11 font-mono text-xs" /></div>
      <div><Label className="text-xs">Memo / tag (if required)</Label><Input value={form.memo} onChange={e=>setForm(f=>({...f,memo:e.target.value}))} className="mt-1 h-11" placeholder="Optional" /></div>
      <div><Label className="text-xs">Amount ({form.asset})</Label><Input required type="number" step="any" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} className="mt-1 h-11" /></div>
      <div className="sm:col-span-2"><Label className="text-xs">Transaction PIN</Label><Input required inputMode="numeric" maxLength={6} type="password" value={form.pin} onChange={e=>setForm(f=>({...f,pin:e.target.value}))} className="mt-1 h-11" placeholder="6-digit PIN" /></div>
      <div className="sm:col-span-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>Available: {money(available)}</span><span>Network fee & platform fee applied on review</span>
      </div>
      <Button type="submit" disabled={loading} className="sm:col-span-2 h-11 bg-navy-deep text-white hover:bg-navy">{loading ? "Submitting…" : "Submit withdrawal"}</Button>
    </form>
  );
}

function History() {
  const { user } = useSession();
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    if (!user) return;
    supabase.from("withdrawal_requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10).then(({ data }) => setRows(data ?? []));
  }, [user?.id]);
  return (
    <div className="card-elevated mt-6 overflow-hidden">
      <div className="border-b border-hairline p-4"><h3 className="font-display text-base font-semibold text-foreground">Withdrawal history</h3></div>
      {rows.length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">No withdrawals yet.</p>
      ) : (
        <ul className="divide-y divide-hairline text-sm">
          {rows.map(r => (
            <li key={r.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0"><p className="truncate font-medium text-foreground">{r.method === "crypto" ? `${r.amount} ${r.asset} · ${r.network}` : money(r.amount)}</p><p className="truncate text-xs text-muted-foreground">{timeAgo(r.created_at)} · {r.recipient.slice(0,24)}</p></div>
              <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold capitalize text-foreground">{r.status.replace(/_/g," ")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
