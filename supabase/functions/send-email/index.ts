const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Hostinger Mail API Config (Protected in Edge Function Environment)
const HOSTINGER_MAIL_TOKEN = Deno.env.get("HOSTINGER_MAIL_TOKEN") || "";
const HOSTINGER_MARKETING_MAIL_TOKEN = Deno.env.get("HOSTINGER_MARKETING_MAIL_TOKEN") || HOSTINGER_MAIL_TOKEN;
const MAILBOX_ID = "ACaeb000dc77e729d4db8fd4b25f51"; // support@pyrow.in
const MARKETING_MAILBOX_ID = Deno.env.get("HOSTINGER_MARKETING_MAILBOX_ID") || ""; // optional separate mailbox
const HOSTINGER_SMTP_HOST = Deno.env.get("HOSTINGER_SMTP_HOST") || "smtp.hostinger.com";
const HOSTINGER_SMTP_PORT = Number(Deno.env.get("HOSTINGER_SMTP_PORT") || "465");
const HOSTINGER_SMTP_USER = Deno.env.get("HOSTINGER_SMTP_USER") || "support@pyrow.in";
const HOSTINGER_SMTP_PASS = Deno.env.get("HOSTINGER_SMTP_PASS") || "";
const SENDER_EMAIL = "support@pyrow.in";

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { to, displayName, subject, text, html, cc, bcc, senderEmail, replyTo } = await req.json();

    if (!to || !Array.isArray(to) || to.length === 0) {
      return new Response(JSON.stringify({ error: "Missing 'to' recipient address." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isMarketingSender =
      typeof senderEmail === "string" &&
      senderEmail.trim().toLowerCase() === "vigneshwaran@pyrow.in";

    // Option A: If sending as vigneshwaran@pyrow.in alias via Hostinger SMTP
    if (isMarketingSender && !MARKETING_MAILBOX_ID && HOSTINGER_SMTP_PASS) {
      const nodemailer = (await import("npm:nodemailer@6.9.16")).default;
      const transporter = nodemailer.createTransport({
        host: HOSTINGER_SMTP_HOST,
        port: HOSTINGER_SMTP_PORT,
        secure: HOSTINGER_SMTP_PORT === 465,
        auth: {
          user: HOSTINGER_SMTP_USER,
          pass: HOSTINGER_SMTP_PASS,
        },
      });

      const fromName = (displayName || "Pyrow").replace(/["\r\n]/g, "").trim();
      const mailOptions: Record<string, any> = {
        from: `"${fromName}" <vigneshwaran@pyrow.in>`,
        to: to.join(", "),
        subject: subject ? subject.trim() : "Promotion from Pyrow",
        text: text ? text.trim() : "",
        html: html ? html.trim() : "",
        replyTo: typeof replyTo === "string" && replyTo.includes("@") ? replyTo.trim() : "vigneshwaran@pyrow.in",
      };
      if (cc && Array.isArray(cc) && cc.length > 0) mailOptions.cc = cc.join(", ");
      if (bcc && Array.isArray(bcc) && bcc.length > 0) mailOptions.bcc = bcc.join(", ");

      const info = await transporter.sendMail(mailOptions);
      return new Response(
        JSON.stringify({ success: true, status: 200, via: "smtp", from: "vigneshwaran@pyrow.in", messageId: info?.messageId }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Option B: Dedicated marketing mailbox (REST API) or default support@pyrow.in mailbox
    const useMarketingMailbox = isMarketingSender && Boolean(MARKETING_MAILBOX_ID);
    const activeMailboxId = useMarketingMailbox ? MARKETING_MAILBOX_ID : MAILBOX_ID;
    const activeToken = useMarketingMailbox ? HOSTINGER_MARKETING_MAIL_TOKEN : HOSTINGER_MAIL_TOKEN;

    const payload: Record<string, any> = {
      to,
      displayName: displayName || "Pyrow Software",
      subject: subject ? subject.trim() : "Notification from Pyrow Software",
      text: text ? text.trim() : "",
      html: html ? html.trim() : "",
    };

    if (cc && Array.isArray(cc) && cc.length > 0) payload.cc = cc;
    if (bcc && Array.isArray(bcc) && bcc.length > 0) payload.bcc = bcc;
    if (typeof replyTo === "string" && replyTo.includes("@")) {
      payload.replyTo = replyTo.trim();
    }

    const hostingerRes = await fetch(
      `https://api.mail.hostinger.com/api/v1/mailboxes/${activeMailboxId}/send`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${activeToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (hostingerRes.status === 204 || hostingerRes.status === 200 || hostingerRes.status === 202) {
      return new Response(JSON.stringify({ success: true, status: hostingerRes.status }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const errorBody = await hostingerRes.text();
    console.error("[Hostinger Edge Function] Hostinger API error:", hostingerRes.status, errorBody);

    return new Response(
      JSON.stringify({
        error: `Hostinger Mail returned ${hostingerRes.status}: ${errorBody || hostingerRes.statusText}`,
      }),
      {
        status: hostingerRes.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("[Hostinger Edge Function] Fatal error:", error);
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
