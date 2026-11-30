import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"
import {
    DEFAULT_ROLE_PERMISSIONS,
    isStaffRole,
    resolvePermissions,
} from "@/lib/admin/permissions"
import { logAuditEvent } from "@/lib/admin/audit"

export async function GET() {
    const supabase = await createClient()
    const auth = await requireStaff(supabase, "can_manage_staff")
    if ("response" in auth) return auth.response

    const supabaseAdmin = createAdminClient()
    const [{ data: staffRows, error }, { data: branches }] = await Promise.all([
        (supabaseAdmin as any)
            .from("user_profiles")
            .select("id, email, first_name, last_name, phone, role, branch_id, permissions, is_active, last_login, created_at")
            .in("role", ["admin", "store_keeper", "sales"])
            .order("created_at", { ascending: false }),
        (supabaseAdmin as any)
            .from("branches")
            .select("id, name, code"),
    ])

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const branchById = new Map((branches || []).map((b: any) => [b.id, b]))

    const staff = (staffRows || []).map((row: any) => ({
        ...row,
        branch: row.branch_id ? branchById.get(row.branch_id) || null : null,
        resolved_permissions: resolvePermissions(row.role, row.permissions),
    }))

    return NextResponse.json({ staff })
}

export async function POST(request: NextRequest) {
    const supabase = await createClient()
    const auth = await requireStaff(supabase, "can_manage_staff")
    if ("response" in auth) return auth.response

    try {
        const body = await request.json()
        const email = String(body?.email || "").trim().toLowerCase()
        const password = String(body?.password || "")
        const firstName = String(body?.firstName || "").trim()
        const lastName = String(body?.lastName || "").trim()
        const phone = body?.phone ? String(body.phone).trim() : null
        const role = String(body?.role || "sales")
        const branchId = body?.branchId ? String(body.branchId) : null

        if (!email || !password || password.length < 6) {
            return NextResponse.json(
                { error: "Valid email and password (min 6 characters) are required" },
                { status: 400 }
            )
        }

        if (!isStaffRole(role)) {
            return NextResponse.json(
                { error: "Role must be admin, store_keeper, or sales" },
                { status: 400 }
            )
        }

        if (role !== "admin" && !branchId) {
            return NextResponse.json(
                { error: "Please assign a branch for Store Keeper or Sales staff" },
                { status: 400 }
            )
        }

        const supabaseAdmin = createAdminClient()

        // Create auth user immediately confirmed so they can log in right away
        const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                first_name: firstName,
                last_name: lastName,
                full_name: `${firstName} ${lastName}`.trim(),
            },
        })

        if (createError || !created?.user) {
            return NextResponse.json(
                { error: createError?.message || "Failed to create staff auth account" },
                { status: 400 }
            )
        }

        const customPermissions =
            body?.permissions && typeof body.permissions === "object"
                ? body.permissions
                : DEFAULT_ROLE_PERMISSIONS[role]

        const { data: profile, error: profileError } = await (supabaseAdmin as any)
            .from("user_profiles")
            .upsert(
                {
                    id: created.user.id,
                    email,
                    first_name: firstName,
                    last_name: lastName,
                    phone,
                    role,
                    branch_id: branchId,
                    permissions: customPermissions,
                    email_verified: true,
                    is_active: true,
                },
                { onConflict: "id" }
            )
            .select("*")
            .single()

        if (profileError) {
            return NextResponse.json({ error: profileError.message }, { status: 400 })
        }

        await logAuditEvent({
            actorId: auth.user.id,
            actorEmail: auth.profile.email,
            actorRole: auth.profile.role,
            branchId,
            action: "staff.created",
            entityType: "staff",
            entityId: created.user.id,
            summary: `Created ${role} account for ${firstName} ${lastName} (${email})`,
            details: {
                email,
                role,
                branch_id: branchId,
                permissions: resolvePermissions(role, customPermissions),
            },
        })

        return NextResponse.json(
            {
                staff: {
                    ...profile,
                    resolved_permissions: resolvePermissions(role, profile.permissions),
                },
            },
            { status: 201 }
        )
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Failed to create staff member" },
            { status: 500 }
        )
    }
}
