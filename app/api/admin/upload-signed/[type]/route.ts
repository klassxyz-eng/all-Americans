import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin/requireAdmin";

const SIGNED_UPLOAD_CONFIG = {
    "campaign-media": {
        bucket: "campaign-media",
        path: "campaign-media",
        prefix: "campaign-image",
        allowedTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
    },
    "campaign-videos": {
        bucket: "campaign-videos",
        path: "campaign-videos",
        prefix: "campaign-video",
        allowedTypes: ["video/mp4", "video/webm", "video/quicktime"],
    },
} as const;

type UploadType = keyof typeof SIGNED_UPLOAD_CONFIG;

export async function POST(
    request: NextRequest,
    { params }: { params: { type: string } }
) {
    try {
        const uploadType = params.type as UploadType;

        if (!SIGNED_UPLOAD_CONFIG[uploadType]) {
            return NextResponse.json(
                { error: "Invalid upload type. Use 'campaign-media' or 'campaign-videos'" },
                { status: 400 }
            );
        }

        const config = SIGNED_UPLOAD_CONFIG[uploadType];
        const { fileName, contentType } = await request.json();

        if (!fileName || !contentType) {
            return NextResponse.json(
                { error: "fileName and contentType are required" },
                { status: 400 }
            );
        }

        const allowedTypes = config.allowedTypes as readonly string[];
        if (!allowedTypes.includes(contentType)) {
            return NextResponse.json(
                { error: "Invalid file type for this upload." },
                { status: 400 }
            );
        }

        const supabase = await createClient();
        const adminCheck = await requireAdmin(supabase);
        if ("response" in adminCheck) {
            return adminCheck.response;
        }

        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const extension = fileName.split(".").pop()?.toLowerCase() || "bin";
        const filename = `${config.prefix}_${timestamp}_${randomString}.${extension}`;
        const path = `${config.path}/${filename}`;

        const { data: signed, error } = await supabase.storage
            .from(config.bucket)
            .createSignedUploadUrl(path);

        if (error || !signed?.signedUrl) {
            console.error("Signed upload error:", error);
            return NextResponse.json(
                { error: "Failed to create signed upload URL", details: error?.message || "Unknown error" },
                { status: 500 }
            );
        }

        const { data } = supabase.storage.from(config.bucket).getPublicUrl(path);

        return NextResponse.json({
            signedUrl: signed.signedUrl,
            path,
            publicUrl: data.publicUrl,
        });
    } catch (error) {
        console.error("Error in POST /api/admin/upload-signed:", error);
        const message = error instanceof Error ? error.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
