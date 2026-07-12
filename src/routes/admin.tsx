import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { Lock, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession, useProfile } from "@/lib/session";
import { money, timeAgo } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { sendUserEmail } from "@/lib/email.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Console — Crestora Bank" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

function Admin() {
  const navigate = useNavigate();
  const { user, loading } = useSession();
  const { isAdmin, loading: pLoading } = useProfile(user);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!loading && !user) navigate({ to: "/login" }); }, [loading, user, navigate]);

  async function claim() {
    if (!password) return toast.error("Enter the admin password");
    setBusy(true);
    const { data, error } = await supabase.rpc("claim_admin", { _password: password });
    setBusy(false);
    if (error) return toast.error(error.message);
    if (!data) return toast.error("Wrong password");
    toast.success("Access granted");
    window.location.reload();
  }

  if (loading || pLoading) return <div className="min-h-screen bg-navy-deep" />;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-navy-deep text-white grid place-items-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center">
            <Lock className="mx-auto h-8 w-8 text-white/60" />
            <h1 className="mt-3 font-display text-2xl font-semibold">Admin console</h1>
            <p className="mt-2 text-sm text-white/60">Enter the admin password to continue.</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); claim(); }} className="mt-6 space-y-3">
            <Input
              autoFocus
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              className="h-11 bg-white/10 border-white/20 text-white placeholder:text-white/40"
            />
            <Button type="submit" disabled={busy} className="h-11 w-full bg-white text-navy-deep hover:bg-white/90">
              {busy ? "Verifying…" : "Enter admin panel"}
            </Button>
            <Link to="/dashboard" className="mt-2 block text-center text-xs text-white/50 hover:text-white">Back to dashboard</Link>
          </form>
        </div>
      </div>
    );
  }

  return <AdminConsole />;
}

function AdminConsole() {
  const [users, setUsers] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [tab, setTab] = useState<"users" | "deposits" | "withdrawals" | "addresses" | "messages">("users");

  const refreshUsers = async () => {
    const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    setUsers(data ?? []);
  };
  useEffect(() => { refreshUsers(); }, []);

  return (
    <div className="min-h-screen bg-navy-deep text-white">
      <header className="border-b border-white/10 bg-navy-deep/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo variant="light" />
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-widest text-white/80">Admin</span>
          </div>
          <Link to="/dashboard" className="rounded-lg bg-white/10 px-3 py-1.5 text-xs hover:bg-white/15">Exit</Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-5 lg:px-8">
        <h1 className="font-display text-3xl font-semibold">Admin console</h1>
        <p className="mt-1 flex items-center gap-2 text-sm text-white/60"><ShieldCheck className="h-4 w-4 text-emerald" /> All actions are logged.</p>

        <div className="mt-6 flex flex-wrap gap-2 overflow-x-auto">
          {(["users","deposits","withdrawals","addresses","messages"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`shrink-0 rounded-lg px-3 py-1.5 text-sm capitalize ${tab===t?"bg-white text-navy-deep":"bg-white/10 hover:bg-white/15"}`}>{t}</button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "users" && <UsersTab users={users} onSelect={setSelected} selected={selected} />}
          {tab === "deposits" && <DepositsQueue />}
          {tab === "withdrawals" && <WithdrawalsQueue />}
          {tab === "addresses" && <AddressesTab />}
          {tab === "messages" && <MessagesTab users={users} />}
        </div>
      </main>
    </div>
  );
}

function UsersTab({ users, selected, onSelect }: any) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
        <div className="border-b border-white/10 p-3 text-sm text-white/60">{users.length} customer{users.length===1?"":"s"}</div>
        <ul className="max-h-[600px] divide-y divide-white/10 overflow-auto">
          {users.map((u: any) => (
            <li key={u.user_id}>
              <button onClick={() => onSelect(u)} className={`w-full px-4 py-3 text-left text-sm hover:bg-white/5 ${selected?.user_id===u.user_id?"bg-white/10":""}`}>
                <p className="truncate font-medium">{u.full_name}</p>
                <p className="truncate text-xs text-white/50">{u.email} · {u.account_number}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>{selected ? <UserDetail user={selected} /> : <div className="grid place-items-center rounded-2xl border border-dashed border-white/10 p-16 text-sm text-white/50">Select a customer</div>}</div>
    </div>
  );
}

function UserDetail({ user }: any) {
  const [account, setAccount] = useState<any>(null);
  const [txns, setTxns] = useState<any[]>([]);
  const [adj, setAdj] = useState({ available: "", pending: "", held: "" });
  const [tx, setTx] = useState({ direction: "credit", amount: "", description: "", status: "completed", type: "deposit" });
  const [msg, setMsg] = useState({ subject: "", body: "", email: true });
  const email = useServerFn(sendUserEmail);

  useEffect(() => { load(); }, [user.user_id]);
  async function load() {
    const [{ data: a }, { data: t }] = await Promise.all([
      supabase.from("accounts").select("*").eq("user_id", user.user_id).maybeSingle(),
      supabase.from("transactions").select("*").eq("user_id", user.user_id).order("created_at", { ascending: false }).limit(20),
    ]);
    setAccount(a); setTxns(t ?? []);
  }

  async function applyAdjustment() {
    if (!account) return;
    const patch: any = {};
    if (adj.available !== "") patch.available_balance = Number(adj.available);
    if (adj.pending !== "") patch.pending_balance = Number(adj.pending);
    if (adj.held !== "") patch.held_balance = Number(adj.held);
    if (!Object.keys(patch).length) return;
    const { error } = await supabase.from("accounts").update(patch).eq("id", account.id);
    if (error) return toast.error(error.message);
    toast.success("Balances updated");
    setAdj({ available: "", pending: "", held: "" });
    load();
  }

  async function addTx() {
    if (!tx.amount || !tx.description) return toast.error("Amount and description required");
    const { error } = await supabase.from("transactions").insert({
      user_id: user.user_id, type: tx.type as any, direction: tx.direction as any, amount: Number(tx.amount),
      description: tx.description, status: tx.status as any,
    });
    if (error) return toast.error(error.message);
    toast.success("Transaction added — reflected on user dashboard.");
    setTx({ direction: "credit", amount: "", description: "", status: "completed", type: "deposit" });
    load();
  }

  async function sendMessage() {
    if (!msg.subject || !msg.body) return toast.error("Subject and body required");
    const { error } = await supabase.from("user_messages").insert({ user_id: user.user_id, subject: msg.subject, body: msg.body });
    if (error) return toast.error(error.message);
    if (msg.email && user.email) {
      try {
        const html = `<div style="font-family:Inter,Arial,sans-serif;padding:24px;max-width:600px;margin:auto"><h2>${escapeHtml(msg.subject)}</h2><p style="white-space:pre-wrap;line-height:1.6">${escapeHtml(msg.body)}</p><hr/><p style="color:#888;font-size:12px">Crestora Bank</p></div>`;
        const r: any = await email({ data: { toEmail: user.email, toName: user.full_name ?? "", subject: msg.subject, html } });
        if (r?.skipped) toast.message("Sent to inbox. Email skipped — Brevo not configured yet.");
        else if (r?.ok === false) toast.error("Sent to inbox. Email failed: " + (r.error || r.reason));
        else toast.success("Message sent to inbox + email");
      } catch (e: any) { toast.error("Sent to inbox. Email failed: " + e.message); }
    } else toast.success("Message sent to inbox");
    setMsg({ subject: "", body: "", email: true });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="font-display text-lg font-semibold">{user.full_name}</h3>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <Info k="Email" v={user.email} /><Info k="Phone" v={user.phone} />
          <Info k="Date of birth" v={user.date_of_birth} /><Info k="Country" v={user.country} />
          <Info k="Address" v={user.address} /><Info k="ID" v={`${user.id_type ?? "—"} · ${user.id_number ?? "—"}`} />
          <Info k="Occupation" v={user.occupation} /><Info k="Source of funds" v={user.source_of_funds} />
          <Info k="Account no." v={user.account_number} /><Info k="KYC" v={user.kyc_status} />
          <Info k="Signed up" v={new Date(user.created_at).toLocaleString()} />
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="font-display text-lg font-semibold">Balances</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3 text-sm">
          {(["available","pending","held"] as const).map(k => (
            <div key={k}>
              <Label className="text-xs capitalize text-white/60">{k}</Label>
              <div className="mt-1 rounded-lg bg-white/5 px-3 py-2 text-sm">{money(Number(account?.[`${k}_balance`] ?? 0))}</div>
              <Input placeholder={`Set new ${k}`} value={(adj as any)[k]} onChange={e => setAdj(a => ({ ...a, [k]: e.target.value }))} type="number" step="0.01" className="mt-2 h-10 bg-white/10 border-white/20 text-white" />
            </div>
          ))}
        </div>
        <Button onClick={applyAdjustment} className="mt-4 bg-white text-navy-deep hover:bg-white/90">Apply balance changes</Button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="font-display text-lg font-semibold">Add transaction</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><Label className="text-xs text-white/60">Type</Label>
            <select value={tx.type} onChange={e=>setTx({...tx,type:e.target.value})} className="mt-1 h-10 w-full rounded-md border border-white/20 bg-white/10 px-2 text-sm">
              {["deposit","withdrawal","transfer","adjustment","fee"].map(x=><option key={x} value={x} className="bg-navy-deep">{x}</option>)}
            </select>
          </div>
          <div><Label className="text-xs text-white/60">Direction</Label>
            <select value={tx.direction} onChange={e=>setTx({...tx,direction:e.target.value})} className="mt-1 h-10 w-full rounded-md border border-white/20 bg-white/10 px-2 text-sm">
              <option value="credit" className="bg-navy-deep">Credit (+)</option><option value="debit" className="bg-navy-deep">Debit (−)</option>
            </select>
          </div>
          <div><Label className="text-xs text-white/60">Amount</Label><Input value={tx.amount} onChange={e=>setTx({...tx,amount:e.target.value})} type="number" step="0.01" className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
          <div><Label className="text-xs text-white/60">Status</Label>
            <select value={tx.status} onChange={e=>setTx({...tx,status:e.target.value})} className="mt-1 h-10 w-full rounded-md border border-white/20 bg-white/10 px-2 text-sm">
              {["pending","processing","completed","failed","reversed","under_review"].map(x=><option key={x} value={x} className="bg-navy-deep">{x}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2"><Label className="text-xs text-white/60">Description</Label><Input value={tx.description} onChange={e=>setTx({...tx,description:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" placeholder="e.g. Salary deposit — Northwind Ltd" /></div>
        </div>
        <Button onClick={addTx} className="mt-4 bg-white text-navy-deep hover:bg-white/90">Add transaction</Button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="font-display text-lg font-semibold">Send message</h3>
        <p className="mt-1 text-xs text-white/50">Delivers to the user's dashboard inbox, and optionally to their email via Brevo.</p>
        <div className="mt-3 space-y-3">
          <div><Label className="text-xs text-white/60">Subject</Label><Input value={msg.subject} onChange={e=>setMsg({...msg,subject:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
          <div><Label className="text-xs text-white/60">Body</Label><textarea rows={5} value={msg.body} onChange={e=>setMsg({...msg,body:e.target.value})} className="mt-1 w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" /></div>
          <label className="flex items-center gap-2 text-xs text-white/70"><input type="checkbox" checked={msg.email} onChange={e=>setMsg({...msg,email:e.target.checked})} /> Also send to email ({user.email})</label>
          <Button onClick={sendMessage} className="bg-white text-navy-deep hover:bg-white/90">Send message</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="border-b border-white/10 p-4"><h3 className="font-display text-base font-semibold">Recent transactions</h3></div>
        {txns.length === 0 ? <p className="p-4 text-sm text-white/50">No transactions.</p> : (
          <ul className="max-h-64 divide-y divide-white/10 overflow-auto text-sm">
            {txns.map(t => (
              <li key={t.id} className="flex items-center justify-between p-3">
                <div><p className="font-medium">{t.description}</p><p className="text-xs text-white/50">{timeAgo(t.created_at)} · {t.status}</p></div>
                <span className={`font-semibold ${t.direction==="credit"?"text-emerald":"text-white"}`}>{t.direction==="credit"?"+":"−"}{money(t.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Info({ k, v }: { k: string; v: any }) { return <div><p className="text-xs text-white/50">{k}</p><p className="truncate">{v ?? "—"}</p></div>; }

function DepositsQueue() {
  const [rows, setRows] = useState<any[]>([]);
  const [cardRows, setCardRows] = useState<any[]>([]);
  const load = () => {
    supabase.from("crypto_deposit_submissions").select("*, profile:profiles!inner(full_name,email)").order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
    supabase.from("card_deposit_submissions").select("*, profile:profiles!inner(full_name,email)").order("created_at", { ascending: false }).then(({ data }) => setCardRows(data ?? []));
  };
  useEffect(() => { load(); }, []);
  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("crypto_deposit_submissions").update({ status: status as any }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Updated"); load();
  }
  async function setCardStatus(id: string, status: string) {
    const { error } = await supabase.from("card_deposit_submissions").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Updated"); load();
  }
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="border-b border-white/10 p-4"><h3 className="font-display text-lg font-semibold">Card deposit review</h3></div>
        {cardRows.length === 0 ? <p className="p-6 text-sm text-white/50">No submissions.</p> : (
          <ul className="divide-y divide-white/10 text-sm">
            {cardRows.map((r: any) => (
              <li key={r.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-medium">{r.profile?.full_name} — {money(r.amount)} · {r.card_brand} •••• {r.card_last4}</p>
                  <p className="text-xs text-white/50">{timeAgo(r.created_at)} · Status: <span className="capitalize">{r.status}</span></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={()=>setCardStatus(r.id,"approved")} className="bg-emerald text-white">Approve</Button>
                  <Button size="sm" onClick={()=>setCardStatus(r.id,"rejected")} className="bg-destructive text-white">Reject</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="border-b border-white/10 p-4"><h3 className="font-display text-lg font-semibold">Crypto deposit review</h3></div>
        {rows.length === 0 ? <p className="p-6 text-sm text-white/50">No submissions.</p> : (
          <ul className="divide-y divide-white/10 text-sm">
            {rows.map((r: any) => (
              <li key={r.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="font-medium">{r.profile?.full_name} — {r.amount_sent} {r.asset} on {r.network}</p>
                  <p className="text-xs text-white/50 break-all">TX: {r.tx_hash}</p>
                  <p className="text-xs text-white/50">Sender: {r.sender_address ?? "—"} · {timeAgo(r.created_at)}</p>
                  <p className="mt-1 text-xs">Status: <span className="capitalize">{r.status.replace(/_/g," ")}</span></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={()=>setStatus(r.id,"credited")} className="bg-emerald text-white">Approve</Button>
                  <Button size="sm" onClick={()=>setStatus(r.id,"under_review")} className="bg-white/10">Review</Button>
                  <Button size="sm" onClick={()=>setStatus(r.id,"rejected")} className="bg-destructive text-white">Reject</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function WithdrawalsQueue() {
  const [rows, setRows] = useState<any[]>([]);
  const load = () => supabase.from("withdrawal_requests").select("*, profile:profiles!inner(full_name,email)").order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
  useEffect(() => { load(); }, []);
  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("withdrawal_requests").update({ status: status as any }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Updated"); load();
  }
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="border-b border-white/10 p-4"><h3 className="font-display text-lg font-semibold">Withdrawal review</h3></div>
      {rows.length === 0 ? <p className="p-6 text-sm text-white/50">No withdrawals.</p> : (
        <ul className="divide-y divide-white/10 text-sm">
          {rows.map((r: any) => (
            <li key={r.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto]">
              <div>
                <p className="font-medium">{r.profile?.full_name} — {r.method === "crypto" ? `${r.amount} ${r.asset} · ${r.network}` : money(r.amount)}</p>
                <p className="text-xs text-white/50 break-all">To: {r.recipient}{r.memo?` (memo: ${r.memo})`:""}</p>
                <p className="text-xs text-white/50">{timeAgo(r.created_at)} · Status: <span className="capitalize">{r.status.replace(/_/g," ")}</span></p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={()=>setStatus(r.id,"approved")} className="bg-white/20">Approve</Button>
                <Button size="sm" onClick={()=>setStatus(r.id,"completed")} className="bg-emerald text-white">Complete</Button>
                <Button size="sm" onClick={()=>setStatus(r.id,"rejected")} className="bg-destructive text-white">Reject</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AddressesTab() {
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({ asset: "USDT", network: "TRC-20", address: "", memo: "", min_deposit: "10", required_confirmations: "12", warning: "Send only the selected asset on the selected network." });
  const load = () => supabase.from("crypto_deposit_addresses").select("*").order("asset").then(({ data }) => setRows(data ?? []));
  useEffect(() => { load(); }, []);
  async function add() {
    if (!form.address) return toast.error("Address required");
    const { error } = await supabase.from("crypto_deposit_addresses").upsert({
      asset: form.asset, network: form.network, address: form.address, memo: form.memo || null,
      min_deposit: Number(form.min_deposit), required_confirmations: Number(form.required_confirmations),
      warning: form.warning, is_active: true,
    }, { onConflict: "asset,network" });
    if (error) return toast.error(error.message);
    toast.success("Saved"); load();
  }
  async function toggle(id: string, is_active: boolean) {
    await supabase.from("crypto_deposit_addresses").update({ is_active }).eq("id", id); load();
  }
  async function del(id: string) {
    await supabase.from("crypto_deposit_addresses").delete().eq("id", id); load();
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="font-display text-lg font-semibold">Add / update address</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><Label className="text-xs text-white/60">Asset</Label><Input value={form.asset} onChange={e=>setForm({...form,asset:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
          <div><Label className="text-xs text-white/60">Network</Label><Input value={form.network} onChange={e=>setForm({...form,network:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
          <div className="sm:col-span-2"><Label className="text-xs text-white/60">Wallet address</Label><Input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white font-mono text-xs" /></div>
          <div><Label className="text-xs text-white/60">Memo / tag</Label><Input value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" placeholder="Optional" /></div>
          <div><Label className="text-xs text-white/60">Min deposit</Label><Input type="number" step="any" value={form.min_deposit} onChange={e=>setForm({...form,min_deposit:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
          <div><Label className="text-xs text-white/60">Confirmations</Label><Input type="number" value={form.required_confirmations} onChange={e=>setForm({...form,required_confirmations:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
          <div className="sm:col-span-2"><Label className="text-xs text-white/60">Warning message</Label><Input value={form.warning} onChange={e=>setForm({...form,warning:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
        </div>
        <Button onClick={add} className="mt-4 bg-white text-navy-deep hover:bg-white/90">Save address</Button>
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="border-b border-white/10 p-4"><h3 className="font-display text-lg font-semibold">Configured addresses</h3></div>
        <ul className="divide-y divide-white/10 text-sm">
          {rows.map(r => (
            <li key={r.id} className="grid gap-1 p-3 sm:grid-cols-[1fr_auto]">
              <div className="min-w-0">
                <p className="font-medium">{r.asset} · {r.network} {!r.is_active && <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px]">disabled</span>}</p>
                <p className="truncate text-xs text-white/50 font-mono">{r.address}</p>
                <p className="text-xs text-white/50">min {r.min_deposit} · {r.required_confirmations} confirmations</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={()=>toggle(r.id, !r.is_active)} className="bg-white/10">{r.is_active?"Disable":"Enable"}</Button>
                <Button size="sm" onClick={()=>del(r.id)} className="bg-destructive text-white">Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MessagesTab({ users }: { users: any[] }) {
  const [sent, setSent] = useState<any[]>([]);
  const [form, setForm] = useState({ user_id: "", subject: "", body: "", email: true });
  const email = useServerFn(sendUserEmail);
  const load = () => supabase.from("user_messages").select("*, profile:profiles!inner(full_name,email)").order("created_at", { ascending: false }).limit(50).then(({ data }) => setSent(data ?? []));
  useEffect(() => { load(); }, []);
  const target = users.find(u => u.user_id === form.user_id);

  async function submit() {
    if (!form.user_id || !form.subject || !form.body) return toast.error("Choose a user, subject and body");
    const { error } = await supabase.from("user_messages").insert({ user_id: form.user_id, subject: form.subject, body: form.body });
    if (error) return toast.error(error.message);
    if (form.email && target?.email) {
      try {
        const html = `<div style="font-family:Inter,Arial,sans-serif;padding:24px;max-width:600px;margin:auto"><h2>${escapeHtml(form.subject)}</h2><p style="white-space:pre-wrap;line-height:1.6">${escapeHtml(form.body)}</p><hr/><p style="color:#888;font-size:12px">Crestora Bank</p></div>`;
        const r: any = await email({ data: { toEmail: target.email, toName: target.full_name ?? "", subject: form.subject, html } });
        if (r?.skipped) toast.message("Sent to inbox. Email skipped — Brevo not configured yet.");
        else if (r?.ok === false) toast.error("Sent to inbox. Email failed: " + (r.error || r.reason));
        else toast.success("Message sent to inbox + email");
      } catch (e: any) { toast.error("Sent to inbox. Email failed: " + e.message); }
    } else toast.success("Message sent");
    setForm({ ...form, subject: "", body: "" });
    load();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <h3 className="font-display text-lg font-semibold">Send message</h3>
        <div className="mt-3 space-y-3">
          <div>
            <Label className="text-xs text-white/60">Recipient</Label>
            <select value={form.user_id} onChange={e=>setForm({...form,user_id:e.target.value})} className="mt-1 h-10 w-full rounded-md border border-white/20 bg-white/10 px-2 text-sm">
              <option value="" className="bg-navy-deep">— choose a customer —</option>
              {users.map(u => <option key={u.user_id} value={u.user_id} className="bg-navy-deep">{u.full_name} · {u.email}</option>)}
            </select>
          </div>
          <div><Label className="text-xs text-white/60">Subject</Label><Input value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} className="mt-1 h-10 bg-white/10 border-white/20 text-white" /></div>
          <div><Label className="text-xs text-white/60">Body</Label><textarea rows={6} value={form.body} onChange={e=>setForm({...form,body:e.target.value})} className="mt-1 w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white" /></div>
          <label className="flex items-center gap-2 text-xs text-white/70"><input type="checkbox" checked={form.email} onChange={e=>setForm({...form,email:e.target.checked})} /> Also send to their email via Brevo</label>
          <Button onClick={submit} className="bg-white text-navy-deep hover:bg-white/90">Send</Button>
        </div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="border-b border-white/10 p-4"><h3 className="font-display text-lg font-semibold">Sent messages</h3></div>
        {sent.length === 0 ? <p className="p-6 text-sm text-white/50">No messages yet.</p> : (
          <ul className="divide-y divide-white/10 text-sm">
            {sent.map((m:any) => (
              <li key={m.id} className="p-4">
                <p className="font-medium">{m.subject}</p>
                <p className="text-xs text-white/50">To: {m.profile?.full_name} · {timeAgo(m.created_at)} · {m.read_at ? "read" : "unread"}</p>
                <p className="mt-1 line-clamp-2 text-xs text-white/70">{m.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function escapeHtml(s: string) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"} as any)[c]); }
