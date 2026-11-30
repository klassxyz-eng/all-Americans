import { NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin/requireAdmin"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET(_request: NextRequest) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    try {
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { data, error } = await adminClient
            .from("newsletter_subscribers")
            .select("*")
            .order("subscribed_at", { ascending: false })

        if (error) {
            console.error("Error fetching newsletter subscribers:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ subscribers: data || [] })
    } catch (err: any) {
        console.error("Newsletter admin API error:", err)
        return NextResponse.json({ error: "Failed to fetch subscribers" }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    const supabase = (await createClient()) as any
    const admin = await requireAdmin(supabase)
    if ("response" in admin) return admin.response

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
        return NextResponse.json({ error: "Subscriber ID is required" }, { status: 400 })
    }

    try {
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { error } = await adminClient
            .from("newsletter_subscribers")
            .delete()
            .eq("id", id)

        if (error) {
            console.error("Error deleting subscriber:", error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({ ok: true })
    } catch (err: any) {
        console.error("Newsletter admin DELETE error:", err)
        return NextResponse.json({ error: "Failed to delete subscriber" }, { status: 500 })
    }
}
