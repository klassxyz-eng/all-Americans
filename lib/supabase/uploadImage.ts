import { createClient } from "@/lib/supabase/client"

function randomId() {
    return Math.random().toString(36).slice(2, 10)
}

function extFromFile(file: File) {
    const name = file.name.toLowerCase()
    if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "jpg"
    if (name.endsWith(".png")) return "png"
    if (name.endsWith(".webp")) return "webp"
    return "bin"
}

function validateImage(file: File) {
    const allowed = ["image/jpeg", "image/png", "image/webp"]
    if (!allowed.includes(file.type)) {
        throw new Error("Only JPEG, PNG, or WEBP images are allowed")
    }
    const max = 5 * 1024 * 1024
    if (file.size > max) {
        throw new Error("Max image size is 5MB")
    }
}

export async function uploadProductImage(
    file: File,
    productId: string
): Promise<{ path: string; publicUrl: string }> {
    validateImage(file)

    const supabase = createClient()

    const timestamp = Date.now()
    const ext = extFromFile(file)
    const filename = `original_${timestamp}_${randomId()}.${ext}`
    const path = `products/${productId}/${filename}`

    const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
        })

    if (uploadError) {
        throw new Error(uploadError.message)
    }

    const { data } = supabase.storage.from("products").getPublicUrl(path)
    if (!data?.publicUrl) {
        throw new Error("Failed to create public URL")
    }

    return { path, publicUrl: data.publicUrl }
}

export async function uploadBannerImage(
    file: File
): Promise<{ path: string; publicUrl: string }> {
    validateImage(file)

    const supabase = createClient()

    const timestamp = Date.now()
    const ext = extFromFile(file)
    const filename = `banner_${timestamp}_${randomId()}.${ext}`
    const path = `banners/${filename}`

    const { error: uploadError } = await supabase.storage
        .from("banners")
        .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
        })

    if (uploadError) {
        throw new Error(uploadError.message)
    }

    const { data } = supabase.storage.from("banners").getPublicUrl(path)
    if (!data?.publicUrl) {
        throw new Error("Failed to create public URL")
    }

    return { path, publicUrl: data.publicUrl }
}

export async function deleteProductImage(path: string) {
    const supabase = createClient()
    const { error } = await supabase.storage.from("products").remove([path])
    if (error) {
        throw new Error(error.message)
    }
}

export async function deleteBannerImage(path: string) {
    const supabase = createClient()
    const { error } = await supabase.storage.from("banners").remove([path])
    if (error) {
        throw new Error(error.message)
    }
}

export async function uploadAboutImage(
    file: File,
    positionKey: string
): Promise<{ path: string; publicUrl: string }> {
    validateImage(file)

    const supabase = createClient()

    const timestamp = Date.now()
    const ext = extFromFile(file)
    const filename = `${positionKey}_${timestamp}_${randomId()}.${ext}`
    const path = `about/${filename}`

    const { error: uploadError } = await supabase.storage
        .from("about-images")
        .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
        })

    if (uploadError) {
        throw new Error(uploadError.message)
    }

    const { data } = supabase.storage.from("about-images").getPublicUrl(path)
    if (!data?.publicUrl) {
        throw new Error("Failed to create public URL")
    }

    return { path, publicUrl: data.publicUrl }
}

export async function deleteAboutImage(path: string) {
    const supabase = createClient()
    const { error } = await supabase.storage.from("about-images").remove([path])
    if (error) {
        throw new Error(error.message)
    }
}
