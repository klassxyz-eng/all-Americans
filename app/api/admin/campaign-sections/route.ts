import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin/requireAdmin";

interface CampaignSectionRow {
    id: string;
    position_key: string;
    title: string;
    subtitle: string;
    description: string | null;
    media_url: string | null;
    media_type: string | null;
    cta_text: string | null;
    cta_link: string | null;
    image_position: string | null;
    theme: string | null;
    display_order: number | null;
    is_active: boolean | null;
    created_at: string | null;
    updated_at: string | null;
}

interface CampaignSectionInsert {
    position_key: string;
    title: string;
    subtitle: string;
    description?: string | null;
    media_url?: string | null;
    media_type?: string | null;
    cta_text?: string | null;
    cta_link?: string | null;
    image_position?: string | null;
    theme?: string | null;
    display_order?: number | null;
    is_active?: boolean | null;
    updated_at?: string;
}

function mapCampaignSection(row: CampaignSectionRow) {
    return {
        id: row.id,
        positionKey: row.position_key,
        title: row.title,
        subtitle: row.subtitle,
        description: row.description || undefined,
        mediaUrl: row.media_url || undefined,
        mediaType: row.media_type || undefined,
        ctaText: row.cta_text || undefined,
        ctaLink: row.cta_link || undefined,
        imagePosition: row.image_position || undefined,
        theme: row.theme || undefined,
        displayOrder: row.display_order || 0,
        isActive: row.is_active || false,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();

        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            const { data: sections, error } = await (supabase as any)
                .from("campaign_sections")
                .select("*")
                .order("display_order", { ascending: true });

            if (error) {
                console.error("Error fetching campaign sections:", error);
                return NextResponse.json({ error: "Failed to fetch campaign sections" }, { status: 500 });
            }

            const mappedSections = (sections as CampaignSectionRow[] || []).map(mapCampaignSection);
            return NextResponse.json({ sections: mappedSections });
        }

        // Use admin client to bypass RLS (admin needs to see all sections including inactive)
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { data: sections, error } = await adminClient
            .from("campaign_sections")
            .select("*")
            .order("display_order", { ascending: true });

        if (error) {
            console.error("Error fetching campaign sections:", error);
            return NextResponse.json({ error: "Failed to fetch campaign sections" }, { status: 500 });
        }

        const mappedSections = (sections as CampaignSectionRow[] || []).map(mapCampaignSection);
        return NextResponse.json({ sections: mappedSections });
    } catch (error) {
        console.error("Error in GET /api/admin/campaign-sections:", error);
        const errorMessage = error instanceof Error ? error.message : "Internal server error";
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            return adminCheck.response;
        }

        const body = await request.json();
        const {
            positionKey,
            title,
            subtitle,
            description,
            mediaUrl,
            mediaType,
            ctaText,
            ctaLink,
            imagePosition,
            theme,
            displayOrder,
            isActive,
        } = body;

        if (!positionKey || !title || !subtitle) {
            return NextResponse.json({ error: "positionKey, title, and subtitle are required" }, { status: 400 });
        }

        const insertData: CampaignSectionInsert = {
            position_key: positionKey as string,
            title: title as string,
            subtitle: subtitle as string,
            description: (description || null) as string | null,
            media_url: (mediaUrl || null) as string | null,
            media_type: (mediaType || null) as string | null,
            cta_text: (ctaText || null) as string | null,
            cta_link: (ctaLink || null) as string | null,
            image_position: (imagePosition || null) as string | null,
            theme: (theme || null) as string | null,
            display_order: (displayOrder || 0) as number,
            is_active: (isActive !== false) as boolean,
            updated_at: new Date().toISOString(),
        };

        // Use admin client to bypass RLS
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { data: section, error } = await adminClient
            .from("campaign_sections")
            .upsert(insertData, { onConflict: "position_key" })
            .select()
            .single();

        if (error) {
            console.error("Error upserting campaign section:", error);
            return NextResponse.json({ error: "Failed to save campaign section: " + error.message }, { status: 500 });
        }

        const mappedSection = mapCampaignSection(section as CampaignSectionRow);
        return NextResponse.json({ section: mappedSection });
    } catch (error) {
        console.error("Error in POST /api/admin/campaign-sections:", error);
        const errorMessage = error instanceof Error ? error.message : "Internal server error";
        return NextResponse.json({ error: "Internal server error: " + errorMessage }, { status: 500 });
    }
}
