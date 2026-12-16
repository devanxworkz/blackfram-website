import { config } from '../config.js';

export function getEmailLogoUrl(): string {
  const base = config.marketingUrl.startsWith('https://')
    ? config.marketingUrl
    : 'https://blackfram.com';
  return `${base}/brand/blackfram-logo-email-480w.png`;
}

export function wrapEmailHtml(bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#fbf8f3;font-family:Inter,system-ui,-apple-system,sans-serif;color:#17130f;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e6dccd;border-radius:12px;padding:28px;">
      <img src="${getEmailLogoUrl()}" alt="Blackfram" width="160" style="display:block;height:auto;max-width:160px;border:0;margin-bottom:20px;" />
      <div style="font-size:15px;line-height:1.6;color:#17130f;">
        ${bodyHtml}
      </div>
      <hr style="border:none;border-top:1px solid #e6dccd;margin:24px 0 14px;" />
      <p style="margin:0;font-size:12px;color:#6b6156;">Blackfram · Support: ${config.smtpFrom || 'support@blackfram.com'}</p>
    </div>
  </body>
</html>`;
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export async function sendEmail(opts: EmailOptions): Promise<{ sent: boolean; reason?: string }> {
  // Try Resend first if configured
  if (config.mailerTransport === 'resend' && config.resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: config.smtpFrom || 'BLACKFRAM <no-reply@blackfram.local>',
          to: [opts.to],
          subject: opts.subject,
          html: opts.html,
          text: opts.text,
          ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
        }),
      });
      if (res.ok) return { sent: true };
      // Log Resend's error response for debugging (no secrets)
      const errBody = await res.text().catch(() => '');
      console.warn(`[email] Resend error ${res.status}: ${errBody}`);
      return { sent: false, reason: `resend_error_${res.status}` };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.warn(`[email] Resend exception: ${msg}`);
      return { sent: false, reason: 'resend_exception' };
    }
  }

  // Try SMTP if configured
  if (config.smtpHost && config.smtpUser && config.smtpPass) {
    try {
      const nodemailer = await import('nodemailer');
      const transporter = nodemailer.createTransport({
        host: config.smtpHost,
        port: config.smtpPort,
        secure: config.smtpPort === 465,
        auth: {
          user: config.smtpUser,
          pass: config.smtpPass,
        },
      });
      await transporter.sendMail({
        from: config.smtpFrom || config.smtpUser,
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
        ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
      });
      return { sent: true };
    } catch (e) {
      return { sent: false, reason: 'smtp_exception' };
    }
  }

  // No email configured - do not pretend to send
  return { sent: false, reason: 'not_configured' };
}
