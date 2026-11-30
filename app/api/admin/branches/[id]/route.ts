import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"
import { logAuditEvent } from "@/lib/admin/audit"

export async function PATCH(
    request: NextRequest,
    context: { params: { id: string } }
) {
    const supabase = await createClient()
    const auth = await requireStaff(supabase, "can_manage_branches")
    if ("response" in auth) return auth.response

    const branchId = context.params.id
    try {
        const body = await request.json()
        const supabaseAdmin = createAdminClient()

        const updates: Record<string, unknown> = {}
        if (typeof body.name === "string" && body.name.trim()) updates.name = body.name.trim()
        if (typeof body.code === "string" && body.code.trim()) {
            updates.code = body.code.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "")
        }
        if (body.address !== undefined) updates.address = body.address ? String(body.address).trim() : null
        if (body.city !== undefined) updates.city = body.city ? String(body.city).trim() : null
        if (body.district !== undefined) updates.district = body.district ? String(body.district).trim() : null
        if (body.phone !== undefined) updates.phone = body.phone ? String(body.phone).trim() : null
        if (typeof body.is_active === "boolean") updates.is_active = body.is_active
        if (typeof body.is_default === "boolean") {
            updates.is_default = body.is_default
            if (body.is_default) {
                await (supabaseAdmin as any)
                    .from("branches")
                    .update({ is_default: false })
                    .neq("id", branchId)
            }
        }

        const { data: branch, error } = await (supabaseAdmin as any)
            .from("branches")
            .update(updates)
            .eq("id", branchId)
            .select("*")
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }

        await logAuditEvent({
            actorId: auth.user.id,
            actorEmail: auth.profile.email,
            actorRole: auth.profile.role,
            branchId: branch.id,
            action: "branch.updated",
            entityType: "branch",
            entityId: branch.id,
            summary: `Updated branch "${branch.name}" (${branch.code})`,
            details: updates,
        })

        return NextResponse.json({ branch })
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Failed to update branch" },
            { status: 500 }
        )
    }
}
