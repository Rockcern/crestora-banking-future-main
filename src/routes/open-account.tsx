import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShieldCheck, ArrowRight, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/open-account")({
  head: () => ({ meta: [{ title: "Open an Account — Crestora Bank" }, { name: "robots", content: "noindex" }] }),
  component: OpenAccount,
});

function OpenAccount() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ accountNumber?: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => (fd.get(k) as string | null)?.trim() ?? "";
    const email = get("email");
    const password = get("password");
    const password2 = get("password2");
    const pin = get("pin");
    const pin2 = get("pin2");

    if (password.length < 8) return toast.error("Password must be at least 8 characters");
    if (password !== password2) return toast.error("Passwords don't match");
    if (!/^\d{6}$/.test(pin)) return toast.error("PIN must be 6 digits");
    if (pin !== pin2) return toast.error("PINs don't match");

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: get("full_name"),
          phone: get("phone"),
          date_of_birth: get("date_of_birth"),
          address: get("address"),
          country: get("country"),
          id_type: get("id_type"),
          id_number: get("id_number"),
          occupation: get("occupation"),
          source_of_funds: get("source_of_funds"),
          pin,
        },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    if (!data.session) {
      toast.success("Check your email to confirm your account, then log in.");
      navigate({ to: "/login" });
      return;
    }
    // fetch account number
    const { data: prof } = await supabase.from("profiles").select("account_number").eq("user_id", data.user!.id).maybeSingle();
    setDone({ accountNumber: prof?.account_number });
  }

  if (done) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-4">
        <div className="card-elevated max-w-md w-full p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-soft text-emerald"><Check className="h-8 w-8" /></span>
          <h2 className="mt-5 font-display text-2xl font-semibold text-navy-deep">Welcome to Crestora</h2>
          <p className="mt-2 text-sm text-muted-foreground">Your account is ready. Here's your account number.</p>
          <div className="mt-5 rounded-2xl border border-hairline bg-white/70 p-4">
            <p className="text-xs text-muted-foreground">Account number</p>
            <p className="font-display text-xl font-semibold text-navy-deep">{done.accountNumber}</p>
          </div>
          <Button onClick={() => navigate({ to: "/dashboard" })} className="mt-6 h-11 w-full bg-navy-deep text-white hover:bg-navy">Go to dashboard <ArrowRight className="ml-1 h-4 w-4" /></Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-hairline bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5 lg:px-8">
          <Logo />
          <Link to="/login" className="text-sm text-muted-foreground hover:text-navy-deep">Already a member? Log in</Link>
        </div>
      </header>
      <form onSubmit={onSubmit} className="mx-auto max-w-3xl px-5 py-10 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-navy-deep">Open your Crestora account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Complete this form to create your bank account. Everything is encrypted.</p>

        <div className="card-elevated mt-6 p-6 space-y-6">
          <Section title="Personal details">
            <Field name="full_name" label="Full legal name" required placeholder="Jane Alex Morgan" />
            <Field name="email" label="Email" type="email" required placeholder="you@crestora.bank" />
            <Field name="phone" label="Phone" required placeholder="+1 555 000 0000" />
            <Field name="date_of_birth" label="Date of birth" type="date" required />
            <Field name="country" label="Country" required placeholder="United States" />
            <Field name="address" label="Residential address" required placeholder="123 Broadway, New York, NY" />
          </Section>
          <Section title="Identity">
            <Field name="id_type" label="ID type" required placeholder="Passport / Driver's License / National ID" />
            <Field name="id_number" label="ID number" required placeholder="AB1234567" />
          </Section>
          <Section title="Employment">
            <Field name="occupation" label="Occupation" required placeholder="Software engineer" />
            <Field name="source_of_funds" label="Source of funds" required placeholder="Salary / Business / Savings / Investments" />
          </Section>
          <Section title="Security">
            <Field name="password" label="Password" type="password" required placeholder="At least 8 characters" />
            <Field name="password2" label="Confirm password" type="password" required placeholder="Repeat password" />
            <Field name="pin" label="Transaction PIN" type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required placeholder="6 digits" />
            <Field name="pin2" label="Confirm PIN" type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required placeholder="6 digits" />
          </Section>
        </div>

        <Button type="submit" disabled={loading} className="mt-6 h-11 w-full bg-navy-deep text-white hover:bg-navy">
          {loading ? "Creating your account…" : "Create account"} <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald" /> 256-bit encryption · KYC compliant
        </p>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 font-display text-lg font-semibold text-navy-deep">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}
function Field({ label, name, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label htmlFor={name} className="text-xs font-medium">{label}</Label>
      <Input id={name} name={name} className="mt-1.5 h-11" {...rest} />
    </div>
  );
}