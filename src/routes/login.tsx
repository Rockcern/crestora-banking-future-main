import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in — Crestora Bank" }, { name: "robots", content: "noindex" }] }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = (fd.get("email") as string).trim();
    const password = fd.get("password") as string;
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    navigate({ to: "/2fa" });
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your Crestora account."
      footer={<>Don't have an account? <Link to="/open-account" className="font-semibold text-royal">Open one</Link></>}
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@crestora.bank" className="mt-1.5 h-11" />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs font-medium text-royal">Forgot password?</Link>
          </div>
          <Input id="password" name="password" type="password" required placeholder="••••••••" className="mt-1.5 h-11" />
        </div>
        <Button type="submit" disabled={loading} className="h-11 w-full bg-navy-deep text-white hover:bg-navy">
          {loading ? "Signing in…" : "Continue"}
        </Button>
      </form>
    </AuthShell>
  );
}