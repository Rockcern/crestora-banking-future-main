import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const Input = z.object({
  toEmail: z.string().email(),
  toName: z.string().optional().default(""),
  subject: z.string().min(1),
  html: z.string().min(1),
});

export const sendUserEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data, context }) => {
    // require admin
    const { data: roles } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId);
    const isAdmin = (roles ?? []).some((r: any) => r.role === "admin");
    if (!isAdmin) throw new Response("Forbidden", { status: 403 });

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    const senderName = process.env.BREVO_SENDER_NAME || "Crestora Bank";
    if (!apiKey || !senderEmail) {
      return { ok: false, skipped: true, reason: "Brevo not configured. Add BREVO_API_KEY and BREVO_SENDER_EMAIL secrets." };
    }
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", "api-key": apiKey },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: data.toEmail, name: data.toName || undefined }],
        subject: data.subject,
        htmlContent: data.html,
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      return { ok: false, skipped: false, error: err };
    }
    return { ok: true };
  });

// Welcome email sent on first login / signup completion
const WelcomeInput = z.object({ userId: z.string().uuid() });
export const sendWelcomeEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => WelcomeInput.parse(d))
  .handler(async ({ data, context }) => {
    // Only send once - guard via a flag column or by checking if profile.welcomed
    const { data: prof } = await context.supabase.from("profiles").select("*").eq("user_id", data.userId).maybeSingle();
    if (!prof) return { ok: false, reason: "no_profile" };

    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    const senderName = process.env.BREVO_SENDER_NAME || "Crestora Bank";
    if (!apiKey || !senderEmail) return { ok: false, skipped: true, reason: "brevo_not_configured" };

    const html = welcomeHtml({
      fullName: prof.full_name ?? "there",
      accountNumber: prof.account_number ?? "—",
      email: prof.email ?? "",
      mobile: prof.phone ?? "—",
      status: prof.kyc_status ?? "pending",
    });

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json", "api-key": apiKey },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: prof.email, name: prof.full_name || undefined }],
        subject: `Welcome to Crestora Bank — Account ${prof.account_number}`,
        htmlContent: html,
      }),
    });
    if (!res.ok) return { ok: false, error: await res.text() };
    return { ok: true };
  });

function welcomeHtml(p: { fullName: string; accountNumber: string; email: string; mobile: string; status: string }) {
  return `<!doctype html><html><body style="margin:0;background:#0b1220;font-family:Inter,Arial,sans-serif;color:#fff;padding:24px">
  <div style="max-width:600px;margin:0 auto">
    <div style="background:#f59e0b;height:80px;border-radius:6px 6px 0 0"></div>
    <div style="background:#0f172a;padding:28px 24px;color:#fff">
      <h2 style="margin:0 0 12px 0;font-weight:600;text-align:center">Hello, ${escapeHtml(p.fullName)}</h2>
      <p style="line-height:1.55;text-align:center;color:#e5e7eb">We are very glad you chose us as your financial institution and hope you will take advantage of our wide variety of savings, investment and loan products, all designed to meet your specific needs.</p>
      <p style="line-height:1.55;color:#e5e7eb">Your account <b>${escapeHtml(p.accountNumber)}</b> is being processed and we will get back to you once your account has been verified.</p>
    </div>
    <table style="width:100%;border-collapse:collapse;background:#0f172a;color:#fff;margin-top:12px">
      <tr><td style="padding:12px;border:1px solid #334155;width:40%">Account Number</td><td style="padding:12px;border:1px solid #334155">${escapeHtml(p.accountNumber)}</td></tr>
      <tr><td style="padding:12px;border:1px solid #334155">Account Email</td><td style="padding:12px;border:1px solid #334155"><a style="color:#60a5fa" href="mailto:${escapeHtml(p.email)}">${escapeHtml(p.email)}</a></td></tr>
      <tr><td style="padding:12px;border:1px solid #334155">Status</td><td style="padding:12px;border:1px solid #334155">${escapeHtml(p.status)}</td></tr>
      <tr><td style="padding:12px;border:1px solid #334155">Account Mobile</td><td style="padding:12px;border:1px solid #334155">${escapeHtml(p.mobile)}</td></tr>
      <tr><td style="padding:12px;border:1px solid #334155">Account Type</td><td style="padding:12px;border:1px solid #334155">Savings</td></tr>
    </table>
    <div style="background:#0f172a;color:#e5e7eb;padding:20px;text-align:center;font-size:13px;line-height:1.5">
      For more detailed information about any of our products or services, please refer to our website, or visit any of our convenient locations.<br/><br/>Respectfully,<br/>Crestora Bank
    </div>
  </div>
  </body></html>`;
}
function escapeHtml(s: string) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"} as any)[c]); }
