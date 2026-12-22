import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sha1Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-1", bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const cloudName = Deno.env.get("CLOUDINARY_CLOUD_NAME") || "";
    const apiKey = Deno.env.get("CLOUDINARY_API_KEY") || "";
    const apiSecret = Deno.env.get("CLOUDINARY_API_SECRET") || "";

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: "Server configuration missing" }, 500);
    }
    if (!cloudName || !apiKey || !apiSecret) {
      return jsonResponse({ error: "Cloudinary credentials are not configured on server" }, 500);
    }

    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!jwt) {
      return jsonResponse({ error: "Missing authorization token" }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Verify JWT using adminClient first, falling back to scoped anon client if needed
    let verifiedUser = null;
    let lastAuthError = "";

    const { data: userData, error: userErr } = await adminClient.auth.getUser(jwt);
    if (!userErr && userData?.user) {
      verifiedUser = userData.user;
    } else {
      lastAuthError = userErr?.message || "";
      if (anonKey) {
        const userClient = createClient(supabaseUrl, anonKey, {
          auth: { autoRefreshToken: false, persistSession: false },
          global: { headers: { Authorization: `Bearer ${jwt}` } },
        });
        const { data: fallbackData, error: fallbackErr } = await userClient.auth.getUser();
        if (!fallbackErr && fallbackData?.user) {
          verifiedUser = fallbackData.user;
        } else if (fallbackErr?.message) {
          lastAuthError = fallbackErr.message;
        }
      }
    }

    if (!verifiedUser) {
      return jsonResponse(
        {
          error: lastAuthError
            ? `Session invalid: ${lastAuthError}`
            : "Invalid or expired session",
        },
        401
      );
    }

    const callerEmail = (verifiedUser.email || "").toLowerCase();
    const { data: callerEmp } = await adminClient
      .from("hr_employees")
      .select("id, status")
      .or(`auth_user_id.eq.${verifiedUser.id},email.ilike.${callerEmail}`)
      .maybeSingle();

    let isAdminUploader = false;
    if (callerEmail !== "support@pyrow.in" && callerEmp?.status !== "active") {
      const { data: permRow } = await adminClient
        .from("admin_user_permissions")
        .select("is_super_admin, allowed_tabs")
        .eq("email", callerEmail)
        .maybeSingle();
      if (permRow?.is_super_admin) {
        isAdminUploader = true;
      } else if (Array.isArray(permRow?.allowed_tabs)) {
        isAdminUploader = permRow.allowed_tabs.some((tab: string) =>
          ["email-promotions", "manual-social", "social"].includes(tab)
        );
      }
    }

    const isAllowed = callerEmail === "support@pyrow.in" || callerEmp?.status === "active" || isAdminUploader;
    if (!isAllowed) {
      return jsonResponse({ error: "Only active staff or authorized admins can upload images" }, 403);
    }

    const body = await req.json().catch(() => ({}));
    const rawFolder = String(body?.folder || "general")
      .replace(/[^a-zA-Z0-9/_-]/g, "_")
      .replace(/\/+/g, "/")
      .replace(/^\/|\/$/g, "");
    const folder = `pyrow-hr/${rawFolder || "general"}`;
    const timestamp = Math.floor(Date.now() / 1000);

    // Cloudinary signature: alphabetical params joined by '&' + api_secret, SHA-1 hex
    const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = await sha1Hex(stringToSign);

    return jsonResponse({
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to sign Cloudinary upload";
    return jsonResponse({ error: message }, 500);
  }
});
