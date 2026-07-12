import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — Crestora Bank" }, { name: "robots", content: "noindex" }] }),
  component: Forgot,
});
function Forgot() {
  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we'll send a secure link." footer={<Link to="/login" className="font-medium text-royal">← Back to log in</Link>}>
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div><Label htmlFor="e">Email</Label><Input id="e" type="email" placeholder="you@crestora.bank" className="mt-1.5 h-11" /></div>
        <Button className="h-11 w-full bg-navy-deep text-white hover:bg-navy">Send reset link</Button>
      </form>
    </AuthShell>
  );
}