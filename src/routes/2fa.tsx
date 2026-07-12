import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { firstName } from "@/lib/session";
import { useServerFn } from "@tanstack/react-start";
import { sendWelcomeEmail } from "@/lib/email.functions";

export const Route = createFileRoute("/2fa")({
  head: () => ({ meta: [{ title: "Enter your PIN — Crestora Bank" }, { name: "robots", content: "noindex" }] }),
  component: PinScreen,
});

function PinScreen() {
  const navigate = useNavigate();
  const welcome = useServerFn(sendWelcomeEmail);
  const [pin, setPin] = useState("");
  const [name, setName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { navigate({ to: "/login" }); return; }
      const { data: p } = await supabase.from("profiles").select("full_name").eq("user_id", data.user.id).maybeSingle();
      setName(p?.full_name ?? data.user.email ?? "");
      setChecked(true);
    })();
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pin.length < 4) return toast.error("Enter your PIN");
    setLoading(true);
    const { data, error } = await supabase.rpc("verify_pin", { _pin: pin });
    setLoading(false);
    if (error) return toast.error(error.message);
    if (!data) { setPin(""); return toast.error("Incorrect PIN. Try again."); }
    // Fire-and-forget welcome email on first successful PIN entry
    (async () => {
      try {
        const { data: u } = await supabase.auth.getUser();
        if (!u.user) return;
        const key = `crestora-welcomed-${u.user.id}`;
        if (typeof window !== "undefined" && localStorage.getItem(key)) return;
        await welcome({ data: { userId: u.user.id } });
        if (typeof window !== "undefined") localStorage.setItem(key, "1");
      } catch {}
    })();
    navigate({ to: "/dashboard" });
  }

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  }

  if (!checked) return null;

  return (
    <AuthShell title={`Hi, ${firstName(name)}`} subtitle="Enter your 6-digit transaction PIN to continue.">
      <form onSubmit={submit} className="space-y-6">
        <InputOTP maxLength={6} value={pin} onChange={setPin}>
          <InputOTPGroup>
            {[0,1,2,3,4,5].map(i => <InputOTPSlot key={i} index={i} className="h-14 w-12 text-lg" />)}
          </InputOTPGroup>
        </InputOTP>
        <Button type="submit" disabled={loading} className="h-11 w-full bg-navy-deep text-white hover:bg-navy">
          {loading ? "Verifying…" : "Log in"}
        </Button>
        <button type="button" onClick={signOut} className="mx-auto block text-xs text-muted-foreground hover:text-navy-deep">Not you? Sign out</button>
      </form>
    </AuthShell>
  );
}