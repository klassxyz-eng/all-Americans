import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"

export async function GET(request: NextRequest) {
    const supabase = await createClient()
    const auth = await requireStaff(supabase, "can_view_audit_logs")
    if ("response" in auth) return auth.response

    const { searchParams } = new URL(request.url)
    const branchId = searchParams.get("branchId")
    const action = searchParams.get("action")
    const limit = Math.min(Number(searchParams.get("limit") || 100), 300)

    const supabaseAdmin = createAdminClient()
    let query = (supabaseAdmin as any)
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit)

    if (branchId && branchId !== "all") {
        query = query.eq("branch_id", branchId)
    }
    if (action && action !== "all") {
        query = query.ilike("action", `${action}%`)
    }

    const [{ data: logs, error }, { data: branches }] = await Promise.all([
        query,
        (supabaseAdmin as any).from("branches").select("id, name, code"),
    ])

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const branchById = new Map((branches || []).map((b: any) => [b.id, b]))
    const enriched = (logs || []).map((l: any) => ({
        ...l,
        branch: l.branch_id ? branchById.get(l.branch_id) || null : null,
    }))

    return NextResponse.json({ logs: enriched })
}
