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

async function findAuthUserByEmail(adminClient: any, targetEmail: string) {
  const normalized = targetEmail.trim().toLowerCase();
  let page = 1;
  while (page <= 10) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 200 });
    if (error) {
      throw new Error(error.message || "Unable to inspect auth accounts");
    }
    const users = data?.users || [];
    const match = users.find((u: any) => (u.email || "").toLowerCase() === normalized);
    if (match) return match;
    if (users.length < 200) break;
    page += 1;
  }
  return null;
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
      return jsonResponse({ error: userErr?.message ? `Session invalid: ${userErr.message}` : "Invalid or expired session" }, 401);
    }

    const callerEmail = (userData.user.email || "").toLowerCase();
    let { data: callerEmp } = await adminClient
      .from("hr_employees")
      .select("id, role, is_founder, status")
      .eq("auth_user_id", userData.user.id)
      .limit(1)
      .maybeSingle();

    if (!callerEmp && callerEmail) {
      const { data: byEmail } = await adminClient
        .from("hr_employees")
        .select("id, role, is_founder, status")
        .ilike("email", callerEmail)
        .limit(1)
        .maybeSingle();
      callerEmp = byEmail;
    }

    const isPrivileged =
      callerEmail === "support@pyrow.in" ||
      Boolean(callerEmp && callerEmp.status === "active" && (callerEmp.is_founder || ["founder", "hr"].includes(callerEmp.role)));

    if (!isPrivileged) {
      return jsonResponse({ error: "Only Founder or HR can manage staff accounts" }, 403);
    }

    let payload: Record<string, any> = {};
    try {
      payload = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON request body" }, 400);
    }

    const action = String(payload?.action || "create");

    if (action === "create") {
      const fullName = String(payload.full_name || "").trim();
      const email = String(payload.email || "").trim().toLowerCase();
      const password = String(payload.password || "");
      const phone = String(payload.phone || "").trim();
      const role = String(payload.role || "employee").toLowerCase();
      const department = String(payload.department || "Engineering").trim();
      const designation = String(payload.designation || "Team Member").trim();
      const managerId = payload.manager_id ? String(payload.manager_id).trim() : null;
      const rawJoining = payload.joining_date ? String(payload.joining_date).trim() : "";
      const joiningDate = /^\d{4}-\d{2}-\d{2}$/.test(rawJoining) ? rawJoining : new Date().toISOString().slice(0, 10);

      if (!fullName || !email || !email.includes("@")) {
        return jsonResponse({ error: "Valid full name and work email are required" }, 400);
      }
      if (!["hr", "manager", "employee", "intern"].includes(role)) {
        return jsonResponse({ error: "Invalid role specified" }, 400);
      }
      if (password.length < 8) {
        return jsonResponse({ error: "Temporary password must be at least 8 characters" }, 400);
      }

      // Create or update Supabase Auth login
      let existingAuth = await findAuthUserByEmail(adminClient, email);
      let authUserId = existingAuth?.id || "";

      if (existingAuth) {
        const { error: updAuthErr } = await adminClient.auth.admin.updateUserById(existingAuth.id, {
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName, role },
        });
        if (updAuthErr) {
          return jsonResponse({ error: updAuthErr.message || "Failed to update existing login account" }, 400);
        }
      } else {
        const { data: createdAuth, error: createAuthErr } = await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName, role },
        });
        if (createAuthErr || !createdAuth?.user) {
          // Handle race/duplicate email gracefully
          if (createAuthErr?.message && /already.*registered|already.*exists/i.test(createAuthErr.message)) {
            existingAuth = await findAuthUserByEmail(adminClient, email);
            if (existingAuth) {
              authUserId = existingAuth.id;
              const { error: retryUpdErr } = await adminClient.auth.admin.updateUserById(existingAuth.id, {
                password,
                email_confirm: true,
                user_metadata: { full_name: fullName, role },
              });
              if (retryUpdErr) {
                return jsonResponse({ error: retryUpdErr.message || "Failed to update login account" }, 400);
              }
            } else {
              return jsonResponse({ error: createAuthErr.message }, 400);
            }
          } else {
            return jsonResponse({ error: createAuthErr?.message || "Failed to create login user" }, 400);
          }
        } else {
          authUserId = createdAuth.user.id;
        }
      }

      // Check for an existing HR employee record by auth_user_id or email first so we never collide on unique keys
      let { data: existingEmp } = await adminClient
        .from("hr_employees")
        .select("*")
        .eq("auth_user_id", authUserId)
        .limit(1)
        .maybeSingle();

      if (!existingEmp) {
        const { data: byEmailEmp } = await adminClient
          .from("hr_employees")
          .select("*")
          .ilike("email", email)
          .limit(1)
          .maybeSingle();
        existingEmp = byEmailEmp;
      }

      if (existingEmp) {
        const safeManagerId = managerId && managerId !== existingEmp.id ? managerId : null;
        const { data: empRow, error: updEmpErr } = await adminClient
          .from("hr_employees")
          .update({
            auth_user_id: authUserId,
            full_name: fullName,
            email,
            phone: phone || null,
            role: existingEmp.is_founder ? existingEmp.role : role,
            department,
            designation,
            manager_id: safeManagerId,
            joining_date: joiningDate,
            status: "active",
          })
          .eq("id", existingEmp.id)
          .select()
          .single();

        if (updEmpErr) {
          return jsonResponse({ error: updEmpErr.message }, 400);
        }
        return jsonResponse({ success: true, employee: empRow });
      }

      // Generate next unique employee code (PYR-002, PYR-003...)
      const { data: existingCodes } = await adminClient.from("hr_employees").select("employee_code");
      const usedCodes = new Set<string>();
      let maxNum = 1;
      (existingCodes || []).forEach((row: { employee_code: string }) => {
        if (row.employee_code) usedCodes.add(row.employee_code.toUpperCase());
        const m = row.employee_code?.match(/PYR-(\d+)/i);
        if (m) {
          const n = parseInt(m[1], 10);
          if (!Number.isNaN(n) && n > maxNum) maxNum = n;
        }
      });

      let nextNum = maxNum + 1;
      let employeeCode = `PYR-${String(nextNum).padStart(3, "0")}`;
      while (usedCodes.has(employeeCode)) {
        nextNum += 1;
        employeeCode = `PYR-${String(nextNum).padStart(3, "0")}`;
      }

      const { data: empRow, error: empErr } = await adminClient
        .from("hr_employees")
        .insert({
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
        })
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
      if (payload.joining_date && /^\d{4}-\d{2}-\d{2}$/.test(String(payload.joining_date).trim())) {
        updates.joining_date = String(payload.joining_date).trim();
      }
      if (payload.manager_id !== undefined) {
        const nextMgr = payload.manager_id ? String(payload.manager_id).trim() : null;
        updates.manager_id = nextMgr && nextMgr !== id ? nextMgr : null;
      }

      if (!target.is_founder) {
        if (payload.role && ["hr", "manager", "employee", "intern"].includes(String(payload.role))) {
          updates.role = String(payload.role);
        }
        if (payload.status && ["active", "inactive"].includes(String(payload.status))) {
          updates.status = String(payload.status);
        }
      }

      if (Object.keys(updates).length === 0) {
        return jsonResponse({ success: true, employee: target });
      }

      const { data: updated, error: updErr } = await adminClient
        .from("hr_employees")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (updErr) return jsonResponse({ error: updErr.message }, 400);

      if (target.auth_user_id && (updates.full_name || updates.role)) {
        await adminClient.auth.admin
          .updateUserById(target.auth_user_id, {
            user_metadata: {
              full_name: String(updates.full_name || target.full_name),
              role: String(updates.role || target.role),
            },
          })
          .catch(() => null);
      }

      return jsonResponse({ success: true, employee: updated });
    }

    if (action === "reset_password") {
      const id = String(payload.id || "");
      const newPassword = String(payload.password || "");
      if (!id || newPassword.length < 8) {
        return jsonResponse({ error: "Employee ID and password (8+ chars) required" }, 400);
      }
      const { data: target } = await adminClient
        .from("hr_employees")
        .select("auth_user_id, email, is_founder")
        .eq("id", id)
        .maybeSingle();

      if (!target) return jsonResponse({ error: "Employee record not found" }, 404);
      if (target.is_founder && callerEmail !== "support@pyrow.in") {
        return jsonResponse({ error: "Only the Founder can reset the Founder password" }, 403);
      }

      let targetAuthId = target.auth_user_id;
      if (!targetAuthId && target.email) {
        const matched = await findAuthUserByEmail(adminClient, target.email);
        targetAuthId = matched?.id || null;
      }
      if (!targetAuthId) return jsonResponse({ error: "Employee auth account not found" }, 404);

      const { error: resetErr } = await adminClient.auth.admin.updateUserById(targetAuthId, {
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
