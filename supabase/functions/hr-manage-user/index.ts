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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: "Server configuration missing" }, 500);
    }

    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!jwt) {
      return jsonResponse({ error: "Missing authorization token" }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Verify caller identity
    const { data: userData, error: userErr } = await adminClient.auth.getUser(jwt);
    if (userErr || !userData?.user) {
      return jsonResponse({ error: "Invalid or expired session" }, 401);
    }

    const callerEmail = (userData.user.email || "").toLowerCase();
    const { data: callerEmp } = await adminClient
      .from("hr_employees")
      .select("id, role, is_founder, status")
      .or(`auth_user_id.eq.${userData.user.id},email.ilike.${callerEmail}`)
      .maybeSingle();

    const isPrivileged =
      callerEmail === "support@pyrow.in" ||
      (callerEmp && callerEmp.status === "active" && ["founder", "hr"].includes(callerEmp.role));

    if (!isPrivileged) {
      return jsonResponse({ error: "Only Founder or HR can manage staff accounts" }, 403);
    }

    const payload = await req.json();
    const action = String(payload?.action || "create");

    if (action === "create") {
      const fullName = String(payload.full_name || "").trim();
      const email = String(payload.email || "").trim().toLowerCase();
      const password = String(payload.password || "");
      const phone = String(payload.phone || "").trim();
      const role = String(payload.role || "employee").toLowerCase();
      const department = String(payload.department || "Engineering").trim();
      const designation = String(payload.designation || "Team Member").trim();
      const managerId = payload.manager_id ? String(payload.manager_id) : null;
      const joiningDate = payload.joining_date ? String(payload.joining_date) : new Date().toISOString().slice(0, 10);

      if (!fullName || !email || !email.includes("@")) {
        return jsonResponse({ error: "Valid full name and work email are required" }, 400);
      }
      if (!["hr", "manager", "employee", "intern"].includes(role)) {
        return jsonResponse({ error: "Invalid role specified" }, 400);
      }
      if (password.length < 8) {
        return jsonResponse({ error: "Temporary password must be at least 8 characters" }, 400);
      }

      // Check if Auth user already exists
      const { data: listData } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
      const existingAuth = listData?.users?.find((u) => (u.email || "").toLowerCase() === email);

      let authUserId = existingAuth?.id || "";
      if (existingAuth) {
        // Update password if re-onboarding an account
        await adminClient.auth.admin.updateUserById(existingAuth.id, {
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName, role },
        });
      } else {
        const { data: createdAuth, error: createAuthErr } = await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName, role },
        });
        if (createAuthErr || !createdAuth?.user) {
          return jsonResponse({ error: createAuthErr?.message || "Failed to create login user" }, 400);
        }
        authUserId = createdAuth.user.id;
      }

      // Generate next employee code (PYR-002, PYR-003...)
      const { data: existingCodes } = await adminClient.from("hr_employees").select("employee_code");
      let maxNum = 1;
      (existingCodes || []).forEach((row: { employee_code: string }) => {
        const m = row.employee_code?.match(/PYR-(\d+)/i);
        if (m) {
          const n = parseInt(m[1], 10);
          if (!Number.isNaN(n) && n > maxNum) maxNum = n;
        }
      });
      const employeeCode = `PYR-${String(maxNum + 1).padStart(3, "0")}`;

      const { data: empRow, error: empErr } = await adminClient
        .from("hr_employees")
        .upsert(
          {
            auth_user_id: authUserId,
            employee_code: employeeCode,
            full_name: fullName,
            email,
            phone: phone || null,
            role,
            department,
            designation,
            manager_id: managerId || null,
            is_founder: email === "support@pyrow.in",
            joining_date: joiningDate,
            status: "active",
          },
          { onConflict: "email" }
        )
        .select()
        .single();

      if (empErr) {
        return jsonResponse({ error: empErr.message }, 400);
      }

      return jsonResponse({ success: true, employee: empRow });
    }

    if (action === "update") {
      const id = String(payload.id || "");
      if (!id) return jsonResponse({ error: "Employee ID is required" }, 400);

      const { data: target } = await adminClient.from("hr_employees").select("*").eq("id", id).maybeSingle();
      if (!target) return jsonResponse({ error: "Employee not found" }, 404);

      const updates: Record<string, unknown> = {};
      if (payload.full_name) updates.full_name = String(payload.full_name).trim();
      if (payload.phone !== undefined) updates.phone = payload.phone ? String(payload.phone).trim() : null;
      if (payload.department) updates.department = String(payload.department).trim();
      if (payload.designation) updates.designation = String(payload.designation).trim();
      if (payload.manager_id !== undefined) updates.manager_id = payload.manager_id || null;

      if (!target.is_founder) {
        if (payload.role && ["hr", "manager", "employee", "intern"].includes(String(payload.role))) {
          updates.role = String(payload.role);
        }
        if (payload.status && ["active", "inactive"].includes(String(payload.status))) {
          updates.status = String(payload.status);
        }
      }

      const { data: updated, error: updErr } = await adminClient
        .from("hr_employees")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (updErr) return jsonResponse({ error: updErr.message }, 400);
      return jsonResponse({ success: true, employee: updated });
    }

    if (action === "reset_password") {
      const id = String(payload.id || "");
      const newPassword = String(payload.password || "");
      if (!id || newPassword.length < 8) {
        return jsonResponse({ error: "Employee ID and password (8+ chars) required" }, 400);
      }
      const { data: target } = await adminClient.from("hr_employees").select("auth_user_id, is_founder").eq("id", id).maybeSingle();
      if (!target?.auth_user_id) return jsonResponse({ error: "Employee auth account not found" }, 404);
      if (target.is_founder && callerEmail !== "support@pyrow.in") {
        return jsonResponse({ error: "Only the Founder can reset the Founder password" }, 403);
      }

      const { error: resetErr } = await adminClient.auth.admin.updateUserById(target.auth_user_id, {
        password: newPassword,
      });
      if (resetErr) return jsonResponse({ error: resetErr.message }, 400);
      return jsonResponse({ success: true });
    }

    return jsonResponse({ error: `Unsupported action: ${action}` }, 400);
  } catch (err: any) {
    console.error("[hr-manage-user] Error:", err);
    return jsonResponse({ error: err?.message || "Internal server error" }, 500);
  }
});
