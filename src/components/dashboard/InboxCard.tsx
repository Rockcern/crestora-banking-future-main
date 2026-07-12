import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/session";
import { Mail, MailOpen } from "lucide-react";
import { timeAgo } from "@/lib/format";

interface Msg { id: string; subject: string; body: string; read_at: string | null; created_at: string; }

export function InboxCard() {
  const { user } = useSession();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [open, setOpen] = useState<Msg | null>(null);

  useEffect(() => {
    if (!user) return;
    const load = () =>
      supabase.from("user_messages").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10)
        .then(({ data }) => setMsgs((data ?? []) as any));
    load();
    const ch = supabase.channel(`msgs-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "user_messages", filter: `user_id=eq.${user.id}` }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  async function openMsg(m: Msg) {
    setOpen(m);
    if (!m.read_at) await supabase.from("user_messages").update({ read_at: new Date().toISOString() }).eq("id", m.id);
  }

  if (msgs.length === 0) return null;
  const unread = msgs.filter(m => !m.read_at).length;

  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-foreground">Inbox</h2>
        {unread > 0 && <span className="rounded-full bg-royal/10 px-2 py-0.5 text-xs font-semibold text-royal">{unread} new</span>}
      </div>
      <div className="card-elevated divide-y divide-hairline overflow-hidden">
        {msgs.map(m => (
          <button key={m.id} onClick={() => openMsg(m)} className="flex w-full items-start gap-3 p-4 text-left hover:bg-accent/40">
            <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${m.read_at ? "bg-accent text-muted-foreground" : "bg-royal/10 text-royal"}`}>
              {m.read_at ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`truncate text-sm ${m.read_at ? "text-foreground" : "font-semibold text-foreground"}`}>{m.subject}</p>
              <p className="line-clamp-2 text-xs text-muted-foreground">{m.body}</p>
            </div>
            <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(m.created_at)}</span>
          </button>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-navy-deep/40 p-4" onClick={() => setOpen(null)}>
          <div onClick={e=>e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-card p-6 shadow-elevated">
            <h3 className="font-display text-xl font-semibold text-foreground">{open.subject}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{new Date(open.created_at).toLocaleString()}</p>
            <div className="mt-4 whitespace-pre-wrap text-sm text-foreground">{open.body}</div>
            <button onClick={() => setOpen(null)} className="mt-6 h-10 w-full rounded-xl bg-navy-deep text-sm font-semibold text-white">Close</button>
          </div>
        </div>
      )}
    </section>
  );
}
