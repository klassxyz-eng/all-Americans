import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const parentId = searchParams.get("parentId")
    const includeChildren = searchParams.get("includeChildren") === "true"

    try {
        const supabase = await createClient()
        
        let query = supabase
            .from("categories")
            .select("id, name, slug, description, image_url, display_order, parent_id")
            .eq("is_active", true)
            .order("display_order", { ascending: true })
            .order("name", { ascending: true })

        // Filter by parent if specified
        if (parentId === "null" || parentId === "") {
            query = query.is("parent_id", null)
        } else if (parentId) {
            query = query.eq("parent_id", parentId)
        }

        const { data, error } = await query

        if (error) {
            console.error("Database error in GET public categories:", error)
            return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 })
        }

        let categories: any[] = data || []

        // If includeChildren is true, fetch children for each category
        if (includeChildren && categories.length > 0) {
            const categoriesWithChildren = await Promise.all(
                categories.map(async (category: any) => {
                    const { data: children } = await supabase
                        .from("categories")
                        .select("id, name, slug, description, image_url, display_order")
                        .eq("parent_id", category.id)
                        .eq("is_active", true)
                        .order("display_order", { ascending: true })
                        .order("name", { ascending: true })

                    return {
                        ...category,
                        children: children || []
                    }
                })
            )
            categories = categoriesWithChildren
        }

        return NextResponse.json({ categories })
    } catch (err: any) {
        console.error("Unexpected error in GET public categories:", err)
        return NextResponse.json({ 
            error: "Failed to fetch categories"
        }, { status: 500 })
    }
}