import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireStaff } from "@/lib/admin/requireAdmin"

const BUCKET_CONFIG = {
    banners: {
        bucket: 'banners',
        path: 'banners',
        prefix: 'banner',
        allowedTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
        maxSize: 5 * 1024 * 1024,
    },
    "banner-videos": {
        bucket: 'banner-videos',
        path: 'banner-videos',
        prefix: 'banner-video',
        allowedTypes: ["video/mp4", "video/webm", "video/quicktime"],
        maxSize: 50 * 1024 * 1024,
    },
    "campaign-media": {
        bucket: 'campaign-media',
        path: 'campaign-media',
        prefix: 'campaign-image',
        allowedTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
        maxSize: 8 * 1024 * 1024,
    },
    "campaign-videos": {
        bucket: 'campaign-videos',
        path: 'campaign-videos',
        prefix: 'campaign-video',
        allowedTypes: ["video/mp4", "video/webm", "video/quicktime"],
        maxSize: 80 * 1024 * 1024,
    },
    products: {
        bucket: 'products', 
        path: 'products',
        prefix: 'product',
        allowedTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
        maxSize: 5 * 1024 * 1024,
    }
} as const

type UploadType = keyof typeof BUCKET_CONFIG

export async function POST(
    request: NextRequest,
    { params }: { params: { type: string } }
) {
    try {
        const uploadType = params.type as UploadType
        
        if (!BUCKET_CONFIG[uploadType]) {
            return NextResponse.json(
                { error: "Invalid upload type. Use 'banners', 'banner-videos', 'campaign-media', 'campaign-videos', or 'products'" },
                { status: 400 }
            )
        }

        const config = BUCKET_CONFIG[uploadType]
        const formData = await request.formData()
        const file = formData.get("file") as File

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
        }

        // Validate file type
        const allowedTypes = config.allowedTypes as readonly string[]
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: "Invalid file type for this upload." },
                { status: 400 }
            )
        }

        // Validate file size (max 5MB)
        if (file.size > config.maxSize) {
            return NextResponse.json(
                { error: "File too large for this upload." },
                { status: 400 }
            )
        }

        // Create server-side Supabase client
        const supabase = await createClient()

        const requiredPerm =
            uploadType === "products" ? "can_manage_products" : "can_manage_storefront"
        const adminCheck = await requireStaff(supabase, requiredPerm)
        if ("response" in adminCheck) {
            return adminCheck.response
        }

        // Generate unique filename
        const timestamp = Date.now()
        const randomString = Math.random().toString(36).substring(2, 15)
        const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
        const filename = `${config.prefix}_${timestamp}_${randomString}.${extension}`
        const path = `${config.path}/${filename}`

        // Upload to Supabase Storage using admin client so authorized Store Keepers can upload product images
        const storageClient = createAdminClient()
        const { error: uploadError } = await storageClient.storage
            .from(config.bucket)
            .upload(path, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: file.type,
            })

        if (uploadError) {
            console.error('Supabase upload error:', uploadError)
            return NextResponse.json(
                { error: "Failed to upload to storage: " + uploadError.message },
                { status: 500 }
            )
        }

        // Get public URL
        const { data } = supabase.storage.from(config.bucket).getPublicUrl(path)
        
        if (!data?.publicUrl) {
            return NextResponse.json(
                { error: "Failed to get public URL" },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            url: data.publicUrl,
            path: path,
            filename: filename,
            size: file.size,
            type: file.type
        })

    } catch (error: any) {
        console.error("Upload error:", error)
        return NextResponse.json(
            { error: "Failed to upload file: " + error.message },
            { status: 500 }
        )
    }
}