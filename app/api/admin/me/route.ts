import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"

export async function GET() {
    const supabase = await createClient()
    const auth = await requireStaff(supabase)
    if ("response" in auth) return auth.response

    let branch = null
    if (auth.profile.branch_id) {
        const supabaseAdmin = createAdminClient()
        const { data } = await (supabaseAdmin as any)
            .from("branches")
            .select("id, name, code, city, district")
            .eq("id", auth.profile.branch_id)
            .single()
        branch = data || null
    }

    return NextResponse.json({
        staff: {
            ...auth.profile,
            branch,
        },
    })
}
