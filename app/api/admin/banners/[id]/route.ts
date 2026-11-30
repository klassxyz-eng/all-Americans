import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin/requireAdmin";
import { HeroBanner } from "@/lib/types";
import { Database } from "@/lib/database.types";

type HeroBannerUpdate = Database['public']['Tables']['hero_banners']['Update'];
type HeroBannerRow = Database['public']['Tables']['hero_banners']['Row'];

// Helper function to map database fields to frontend format
function mapHeroBanner(b: HeroBannerRow): HeroBanner {
    return {
        id: b.id,
        title: b.title,
        subtitle: b.subtitle,
        description: b.description || undefined,
        imageUrl: b.image_url || "",
        videoUrl: b.video_url || undefined,
        mediaType: (b.media_type as HeroBanner["mediaType"]) || undefined,
        ctaText: b.cta_text,
        ctaLink: b.cta_link,
        displayOrder: b.display_order || 0,
        isActive: b.is_active || false,
        createdAt: b.created_at || new Date().toISOString(),
        updatedAt: b.updated_at || new Date().toISOString()
    }
}

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = await createClient();
        
        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            return adminCheck.response;
        }
        
        // Use admin client to bypass RLS
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { data: banner, error } = await adminClient
            .from('hero_banners')
            .select('*')
            .eq('id', params.id)
            .single();

        if (error) {
            console.error('Error fetching banner:', error);
            return NextResponse.json({ error: 'Banner not found' }, { status: 404 });
        }

        // Map the data to frontend format
        const mappedBanner = mapHeroBanner(banner as HeroBannerRow);

        return NextResponse.json({ banner: mappedBanner });
    } catch (error) {
        console.error('Error in GET /api/admin/banners/[id]:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = await createClient();
        
        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            return adminCheck.response;
        }
        
        const body = await request.json();
        
        const { title, subtitle, description, imageUrl, videoUrl, mediaType, ctaText, ctaLink, displayOrder, isActive } = body;
        const resolvedMediaType = (mediaType as HeroBanner["mediaType"]) || "image";
        const hasMedia = resolvedMediaType === "video" ? !!videoUrl : !!imageUrl;

        if (!title || !subtitle || !hasMedia || !ctaText || !ctaLink) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Type the update data properly
        const updateData: HeroBannerUpdate = {
            title: title as string,
            subtitle: subtitle as string,
            description: description as string | null,
            image_url: resolvedMediaType === "image" ? (imageUrl as string) : null,
            video_url: resolvedMediaType === "video" ? (videoUrl as string) : null,
            media_type: resolvedMediaType,
            cta_text: ctaText as string,
            cta_link: ctaLink as string,
            display_order: (displayOrder || 0) as number,
            is_active: (isActive !== false) as boolean
        };

        // Use admin client to bypass RLS
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { data: banner, error } = await adminClient
            .from('hero_banners')
            .update(updateData)
            .eq('id', params.id)
            .select()
            .single();

        if (error) {
            console.error('Error updating banner:', error);
            return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 });
        }

        // Map the returned data to frontend format
        const mappedBanner = mapHeroBanner(banner as HeroBannerRow);

        return NextResponse.json({ banner: mappedBanner });
    } catch (error) {
        console.error('Error in PUT /api/admin/banners/[id]:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const supabase = await createClient();
        
        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            return adminCheck.response;
        }
        
        // Use admin client to bypass RLS
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { error } = await adminClient
            .from('hero_banners')
            .delete()
            .eq('id', params.id);

        if (error) {
            console.error('Error deleting banner:', error);
            return NextResponse.json({ error: 'Failed to delete banner' }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error in DELETE /api/admin/banners/[id]:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}