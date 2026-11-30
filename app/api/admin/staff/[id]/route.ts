import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"
import { isStaffRole, resolvePermissions } from "@/lib/admin/permissions"
import { logAuditEvent } from "@/lib/admin/audit"

export async function PATCH(
    request: NextRequest,
    context: { params: { id: string } }
) {
    const supabase = await createClient()
    const auth = await requireStaff(supabase, "can_manage_staff")
    if ("response" in auth) return auth.response

    const targetId = context.params.id

    try {
        const body = await request.json()
        const supabaseAdmin = createAdminClient()

        const { data: before, error: fetchError } = await (supabaseAdmin as any)
            .from("user_profiles")
            .select("id, email, first_name, last_name, role, branch_id, permissions, is_active")
            .eq("id", targetId)
            .single()

        if (fetchError || !before) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 })
        }

        // Prevent admin from accidentally deactivating themselves
        if (targetId === auth.user.id && body.is_active === false) {
            return NextResponse.json(
                { error: "You cannot deactivate your own admin account" },
                { status: 400 }
            )
        }

        const updates: Record<string, unknown> = {}
        if (typeof body.role === "string" && isStaffRole(body.role)) {
            updates.role = body.role
        }
        if (body.branch_id !== undefined) {
            updates.branch_id = body.branch_id || null
        }
        if (typeof body.is_active === "boolean") {
            updates.is_active = body.is_active
        }
        if (body.permissions && typeof body.permissions === "object") {
            updates.permissions = body.permissions
        }

        const { data: updated, error: updateError } = await (supabaseAdmin as any)
            .from("user_profiles")
            .update(updates)
            .eq("id", targetId)
            .select("*")
            .single()

        if (updateError) {
            return NextResponse.json({ error: updateError.message }, { status: 400 })
        }

        // Optional password reset by admin
        if (typeof body.newPassword === "string" && body.newPassword.length >= 6) {
            await supabaseAdmin.auth.admin.updateUserById(targetId, {
                password: body.newPassword,
            })
        }

        const actionType =
            body.permissions !== undefined
                ? "staff.permissions_updated"
                : body.is_active !== undefined && body.is_active !== before.is_active
                ? body.is_active
                    ? "staff.activated"
                    : "staff.deactivated"
                : "staff.updated"

        await logAuditEvent({
            actorId: auth.user.id,
            actorEmail: auth.profile.email,
            actorRole: auth.profile.role,
            branchId: updated.branch_id || null,
            action: actionType,
            entityType: "staff",
            entityId: targetId,
            summary: `Updated staff access for ${updated.email} (role: ${updated.role}, active: ${updated.is_active})`,
            details: {
                before: {
                    role: before.role,
                    branch_id: before.branch_id,
                    is_active: before.is_active,
                    permissions: resolvePermissions(before.role, before.permissions),
                },
                after: {
                    role: updated.role,
                    branch_id: updated.branch_id,
                    is_active: updated.is_active,
                    permissions: resolvePermissions(updated.role, updated.permissions),
                },
            },
        })

        return NextResponse.json({
            staff: {
                ...updated,
                resolved_permissions: resolvePermissions(updated.role, updated.permissions),
            },
        })
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Failed to update staff member" },
            { status: 500 }
        )
    }
}
