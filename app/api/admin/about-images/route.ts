import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/admin/requireAdmin";

// Database row type for about_images
interface AboutImageRow {
    id: string;
    position_key: string;
    image_url: string;
    alt_text: string | null;
    source_type: string;
    storage_path: string | null;
    created_at: string | null;
    updated_at: string | null;
}

// Insert type for about_images
interface AboutImageInsert {
    position_key: string;
    image_url: string;
    alt_text?: string | null;
    source_type?: string;
    storage_path?: string | null;
    updated_at?: string;
}

// Helper function to map database fields to frontend format
function mapAboutImage(row: AboutImageRow) {
    return {
        id: row.id,
        positionKey: row.position_key,
        imageUrl: row.image_url,
        altText: row.alt_text,
        sourceType: row.source_type,
        storagePath: row.storage_path,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

// GET: Fetch all about images
export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();

        // Note: About images are public, but we still check admin for consistency
        // You can remove this check if you want public access
        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            // Allow public read - return images anyway
            const { data: images, error } = await (supabase as any)
                .from('about_images')
                .select('*')
                .order('position_key', { ascending: true });

            if (error) {
                console.error('Error fetching about images:', error);
                return NextResponse.json({ error: 'Failed to fetch about images' }, { status: 500 });
            }

            const mappedImages = (images as AboutImageRow[] || []).map(mapAboutImage);
            return NextResponse.json({ images: mappedImages });
        }

        const { data: images, error } = await (supabase as any)
            .from('about_images')
            .select('*')
            .order('position_key', { ascending: true });

        if (error) {
            console.error('Error fetching about images:', error);
            return NextResponse.json({ error: 'Failed to fetch about images' }, { status: 500 });
        }

        const mappedImages = (images as AboutImageRow[] || []).map(mapAboutImage);
        return NextResponse.json({ images: mappedImages });
    } catch (error) {
        console.error('Error in GET /api/admin/about-images:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}

// POST: Create or update an about image
export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            return adminCheck.response;
        }

        const body = await request.json();
        const { positionKey, imageUrl, altText, sourceType, storagePath } = body;

        if (!positionKey || !imageUrl) {
            return NextResponse.json({ error: 'positionKey and imageUrl are required' }, { status: 400 });
        }

        // Type the insert data properly
        const insertData: AboutImageInsert = {
            position_key: positionKey as string,
            image_url: imageUrl as string,
            alt_text: (altText || null) as string | null,
            source_type: (sourceType || 'url') as string,
            storage_path: (storagePath || null) as string | null,
            updated_at: new Date().toISOString(),
        };

        // Use admin client to bypass RLS
        let adminClient: any
        try {
            adminClient = createAdminClient()
        } catch {
            adminClient = supabase
        }

        const { data: image, error } = await adminClient
            .from('about_images')
            .upsert(insertData, { onConflict: 'position_key' })
            .select()
            .single();

        if (error) {
            console.error('Error upserting about image:', error);
            return NextResponse.json({ error: 'Failed to save about image: ' + error.message }, { status: 500 });
        }

        const mappedImage = mapAboutImage(image as AboutImageRow);
        return NextResponse.json({ image: mappedImage });
    } catch (error) {
        console.error('Error in POST /api/admin/about-images:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        return NextResponse.json({ error: 'Internal server error: ' + errorMessage }, { status: 500 });
    }
}
