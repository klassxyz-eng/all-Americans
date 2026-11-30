import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"
import { logAuditEvent } from "@/lib/admin/audit"

export async function GET() {
    const supabase = await createClient()
    const auth = await requireStaff(supabase)
    if ("response" in auth) return auth.response

    const supabaseAdmin = createAdminClient()
    const [{ data: branches, error }, { data: invRows }, { data: staffRows }] = await Promise.all([
        (supabaseAdmin as any)
            .from("branches")
            .select("*")
            .order("is_default", { ascending: false })
            .order("created_at", { ascending: true }),
        (supabaseAdmin as any)
            .from("branch_inventory")
            .select("branch_id, quantity, low_stock_threshold"),
        (supabaseAdmin as any)
            .from("user_profiles")
            .select("id, branch_id, role, is_active")
            .in("role", ["admin", "store_keeper", "sales"]),
    ])

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const enriched = (branches || []).map((b: any) => {
        const bInv = (invRows || []).filter((r: any) => r.branch_id === b.id)
        const totalUnits = bInv.reduce((sum: number, r: any) => sum + Number(r.quantity || 0), 0)
        const lowStockCount = bInv.filter(
            (r: any) => Number(r.quantity || 0) <= Number(r.low_stock_threshold ?? 5)
        ).length
        const staffCount = (staffRows || []).filter(
            (s: any) => s.branch_id === b.id && s.is_active !== false
        ).length

        return {
            ...b,
            stats: {
                skuCount: bInv.length,
                totalUnits,
                lowStockCount,
                staffCount,
            },
        }
    })

    return NextResponse.json({ branches: enriched })
}

export async function POST(request: NextRequest) {
    const supabase = await createClient()
    const auth = await requireStaff(supabase, "can_manage_branches")
    if ("response" in auth) return auth.response

    try {
        const body = await request.json()
        const name = String(body?.name || "").trim()
        const code = String(body?.code || "")
            .trim()
            .toUpperCase()
            .replace(/[^A-Z0-9-]/g, "")

        if (!name || !code) {
            return NextResponse.json(
                { error: "Branch name and code are required" },
                { status: 400 }
            )
        }

        const supabaseAdmin = createAdminClient()

        if (body?.is_default) {
            await (supabaseAdmin as any)
                .from("branches")
                .update({ is_default: false })
                .neq("code", code)
        }

        const { data: branch, error } = await (supabaseAdmin as any)
            .from("branches")
            .insert({
                name,
                code,
                address: body?.address ? String(body.address).trim() : null,
                city: body?.city ? String(body.city).trim() : "Freetown",
                district: body?.district ? String(body.district).trim() : "Western Area Urban",
                phone: body?.phone ? String(body.phone).trim() : null,
                is_default: Boolean(body?.is_default),
                is_active: true,
            })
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
            action: "branch.created",
            entityType: "branch",
            entityId: branch.id,
            summary: `Created branch "${branch.name}" (${branch.code})`,
            details: { name: branch.name, code: branch.code, city: branch.city },
        })

        return NextResponse.json({ branch }, { status: 201 })
    } catch (error: any) {
        return NextResponse.json(
            { error: error?.message || "Failed to create branch" },
            { status: 500 }
        )
    }
}
