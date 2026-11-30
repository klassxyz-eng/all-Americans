import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user?.email) {
            return NextResponse.json({ subscribed: false })
        }

        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { data } = await adminClient
            .from("newsletter_subscribers")
            .select("id")
            .eq("email", user.email.trim().toLowerCase())
            .eq("is_active", true)
            .maybeSingle()

        return NextResponse.json({ subscribed: Boolean(data) })
    } catch {
        return NextResponse.json({ subscribed: false })
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json().catch(() => null)
        if (!body || typeof body.email !== "string") {
            return NextResponse.json({ error: "Email is required" }, { status: 400 })
        }

        const email = body.email.trim().toLowerCase()

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 })
        }

        let supabase: any
        try {
            supabase = createAdminClient()
        } catch {
            supabase = await createClient()
        }

        const { error } = await supabase
            .from("newsletter_subscribers")
            .upsert(
                { email, is_active: true, subscribed_at: new Date().toISOString() },
                { onConflict: "email" }
            )

        if (error) {
            console.error("Newsletter subscription error:", error)
            return NextResponse.json({ error: "Failed to subscribe. Please try again." }, { status: 500 })
        }

        return NextResponse.json({ ok: true, message: "Successfully subscribed!" })
    } catch (err: any) {
        console.error("Newsletter API error:", err)
        return NextResponse.json({ error: "Internal server error" }, { status: 500 })
    }
}
