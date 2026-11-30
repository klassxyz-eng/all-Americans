"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, Upload, Star, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { SafeImage } from "@/components/ui/safe-image"
import { FileUpload } from "@/components/ui/file-upload"
import { useToast } from "@/components/ui/use-toast"
import { isValidImageUrl, suggestBetterImageUrl } from "@/lib/image-utils"

type ProductPayload = {
    id: string
    name: string
    slug: string
    sku: string | null
    base_price: number
    short_description: string | null
    description: string | null
    brand: string | null
    material: string | null
    care_instructions: string | null
    category_id: string | null
    is_active: boolean | null
    is_featured: boolean | null
    is_new_arrival: boolean | null
    is_best_seller: boolean | null
    product_images: ProductImagePayload[]
    product_variants: ProductVariantPayload[]
}

type ProductImagePayload = {
    id: string
    url: string
    alt_text: string | null
    display_order: number | null
    is_primary: boolean | null
}

type ProductVariantPayload = {
    id: string
    sku: string | null
    size: string | null
    color: string | null
    color_hex: string | null
    price_adjustment: number | null
    stock_quantity: number | null
    is_active: boolean | null
    low_stock_threshold: number | null
}

type Category = {
    id: string
    name: string
    slug: string
}

export function EditProductForm({ productId }: { productId: string }) {
    const router = useRouter()
    const { toast } = useToast()

    const [loading, setLoading] = React.useState(true)
    const [saving, setSaving] = React.useState(false)
    const [error, setError] = React.useState<string | null>(null)
    const [savedMsg, setSavedMsg] = React.useState<string | null>(null)

    const [product, setProduct] = React.useState<ProductPayload | null>(null)
    const [categories, setCategories] = React.useState<Category[]>([])

    // Basic product fields
    const [name, setName] = React.useState("")
    const [slug, setSlug] = React.useState("")
    const [sku, setSku] = React.useState("")
    const [basePrice, setBasePrice] = React.useState("0")
    const [categoryId, setCategoryId] = React.useState("")

    const [shortDescription, setShortDescription] = React.useState("")
    const [description, setDescription] = React.useState("")

    const [brand, setBrand] = React.useState("")
    const [material, setMaterial] = React.useState("")
    const [careInstructions, setCareInstructions] = React.useState("")

    const [isActive, setIsActive] = React.useState(false)
    const [isFeatured, setIsFeatured] = React.useState(false)
    const [isNewArrival, setIsNewArrival] = React.useState(false)
    const [isBestSeller, setIsBestSeller] = React.useState(false)
    const [isShop, setIsShop] = React.useState(false)

    // Images state
    const [images, setImages] = React.useState<ProductImagePayload[]>([])
    const [newImageUrl, setNewImageUrl] = React.useState("")
    const [newImageAlt, setNewImageAlt] = React.useState("")
    const [uploadMethod, setUploadMethod] = React.useState<"url" | "upload">("upload")
    const [replacingImageId, setReplacingImageId] = React.useState<string | null>(null)

    // Variants state
    const [variants, setVariants] = React.useState<ProductVariantPayload[]>([])
    const [showNewVariant, setShowNewVariant] = React.useState(false)
    const [newVariant, setNewVariant] = React.useState({
        sku: "",
        size: "",
        color: "",
        colorHex: "",
        priceAdjustment: "0",
        stockQuantity: "0",
        lowStockThreshold: "5",
        isActive: true,
    })

    const colorHexMap: Record<string, string> = {
        black: "#0f0f0f",
        white: "#ffffff",
        gray: "#9ca3af",
        grey: "#9ca3af",
        navy: "#1f2a44",
        blue: "#2563eb",
        red: "#dc2626",
        green: "#16a34a",
        yellow: "#f59e0b",
        beige: "#e7d8c9",
        brown: "#8b5e34",
        tan: "#d2b48c",
        cream: "#f5efe6",
        ivory: "#f6f1e7",
        gold: "#d4af37",
        silver: "#c0c0c0",
        pink: "#ec4899",
        purple: "#7c3aed",
        orange: "#f97316",
        burgundy: "#7f1d1d",
        maroon: "#7f1d1d",
        olive: "#556b2f",
    }

    const resolveColorHex = (colorName: string, fallback?: string) => {
        if (fallback) return fallback
        const key = colorName.trim().toLowerCase()
        return colorHexMap[key] || ""
    }

    React.useEffect(() => {
        if (!newVariant.color.trim() || newVariant.colorHex.trim()) return
        const resolved = resolveColorHex(newVariant.color)
        if (!resolved) return
        setNewVariant((prev) => ({ ...prev, colorHex: resolved }))
    }, [newVariant.color, newVariant.colorHex])

    React.useEffect(() => {
        let alive = true

        async function load() {
            setLoading(true)
            setError(null)

            try {
                // Load product data
                const productRes = await fetch(`/api/admin/products/${productId}`)
                const productBody = await productRes.json().catch(() => ({}))
                if (!productRes.ok) {
                    throw new Error(productBody?.error || "Failed to load product")
                }

                // Load categories
                const categoriesRes = await fetch("/api/admin/categories")
                const categoriesBody = await categoriesRes.json().catch(() => ({ categories: [] }))

                if (!alive) return

                const p = productBody.product as ProductPayload
                setProduct(p)
                setCategories(categoriesBody.categories || [])

                // Set form fields
                setName(p.name || "")
                setSlug(p.slug || "")
                setSku(p.sku || "")
                setBasePrice(String(p.base_price ?? 0))
                setCategoryId(p.category_id || "")
                setShortDescription(p.short_description || "")
                setDescription(p.description || "")
                setBrand(p.brand || "")
                setMaterial(p.material || "")
                setCareInstructions(p.care_instructions || "")

                setIsActive(Boolean(p.is_active))
                setIsFeatured(Boolean(p.is_featured))
                setIsNewArrival(Boolean(p.is_new_arrival))
                setIsBestSeller(Boolean(p.is_best_seller))
                setIsShop(Boolean((p as any).is_shop))

                // Set images and variants
                setImages(p.product_images || [])
                setVariants(p.product_variants || [])

                setLoading(false)
            } catch (e: any) {
                if (!alive) return
                setError(e?.message || "Failed to load product")
                setLoading(false)
            }
        }

        load()

        return () => {
            alive = false
        }
    }, [productId])

    async function onSave() {
        setSavedMsg(null)
        setError(null)
        setSaving(true)

        try {
            const payload = {
                name,
                slug,
                sku,
                basePrice: Number(basePrice),
                categoryId: categoryId === "none" ? null : (categoryId || null),
                shortDescription,
                description,
                brand,
                material,
                careInstructions,
                isActive,
                isFeatured,
                isNewArrival,
                isBestSeller,
                isShop,
            }

            const res = await fetch(`/api/admin/products/${productId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            const body = await res.json().catch(() => ({}))
            if (!res.ok) {
                throw new Error(body?.error || "Failed to save")
            }

            setSavedMsg("Saved")
            toast({
                title: "Product updated",
                description: "Product details have been saved successfully.",
            })
            router.refresh()
        } catch (e: any) {
            setError(e?.message || "Failed to save")
            toast({
                title: "Error",
                description: e?.message || "Failed to save product",
                variant: "destructive",
            })
        } finally {
            setSaving(false)
        }
    }

    // Image management functions
    async function addImageFromUrl() {
        if (!newImageUrl.trim()) return

        // Validate URL
        const validation = isValidImageUrl(newImageUrl.trim())
        if (!validation.valid) {
            // Try to suggest a better URL
            const suggestion = suggestBetterImageUrl(newImageUrl.trim())
            if (suggestion) {
                toast({
                    title: "URL Issue Detected",
                    description: `${validation.error}. Try using the direct image URL instead.`,
                    variant: "destructive",
                })
                setNewImageUrl(suggestion)
                return
            }

            toast({
                title: "Invalid Image URL",
                description: validation.error,
                variant: "destructive",
            })
            return
        }

        await addImageToProduct(newImageUrl.trim())
        setNewImageUrl("")
    }

    async function handleFileUpload(url: string) {
        if (replacingImageId) {
            await replaceImage(replacingImageId, url)
            setReplacingImageId(null)
        } else {
            await addImageToProduct(url)
        }
    }

    async function replaceImage(imageId: string, newUrl: string) {
        try {
            const res = await fetch(`/api/admin/products/${productId}/images/${imageId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    url: newUrl,
                    altText: newImageAlt.trim() || null
                }),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to replace image")
            }

            // Force refresh images with cache busting
            await refreshImages()

            setNewImageAlt("")
            
            toast({
                title: "Image replaced",
                description: "Product image has been replaced successfully.",
            })
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to replace image",
                variant: "destructive",
            })
        }
    }

    async function addImageToProduct(imageUrl: string) {
        try {
            const res = await fetch(`/api/admin/products/${productId}/images`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    url: imageUrl,
                    altText: newImageAlt.trim() || null,
                    displayOrder: images.length,
                    isPrimary: images.length === 0, // First image is primary by default
                }),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to add image")
            }

            // Force refresh images with cache busting
            await refreshImages()

            setNewImageAlt("")
            
            toast({
                title: "Image added",
                description: "Product image has been added successfully.",
            })
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to add image",
                variant: "destructive",
            })
        }
    }

    async function refreshImages() {
        try {
            console.log('Refreshing images for product:', productId)
            
            // Add cache busting parameter to force fresh data
            const timestamp = Date.now()
            const imagesRes = await fetch(`/api/admin/products/${productId}/images?t=${timestamp}`, {
                cache: 'no-store',
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            })
            const imagesBody = await imagesRes.json()
            
            console.log('Fetched images:', imagesBody.images)
            
            if (imagesRes.ok) {
                // Force state update with new array reference and trigger re-render
                const newImages = imagesBody.images || []
                setImages([...newImages])
                
                console.log('Updated images state:', newImages)
                
                // Also trigger a router refresh to update any cached data
                router.refresh()
            }
        } catch (error) {
            console.error('Failed to refresh images:', error)
        }
    }

    function handleUploadError(error: string) {
        toast({
            title: "Upload Error",
            description: error,
            variant: "destructive",
        })
    }

    async function deleteImage(imageId: string) {
        if (!confirm("Delete this image?")) return

        try {
            const res = await fetch(`/api/admin/products/${productId}/images/${imageId}`, {
                method: "DELETE",
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to delete image")
            }

            // Force refresh images instead of manual state update
            await refreshImages()
            
            toast({
                title: "Image deleted",
                description: "Product image has been removed.",
            })
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to delete image",
                variant: "destructive",
            })
        }
    }

    async function setPrimaryImage(imageId: string) {
        try {
            const res = await fetch(`/api/admin/products/${productId}/images/${imageId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isPrimary: true }),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to set primary image")
            }

            // Force refresh images instead of manual state update
            await refreshImages()
            
            toast({
                title: "Primary image updated",
                description: "Primary product image has been set.",
            })
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to set primary image",
                variant: "destructive",
            })
        }
    }

    // Variant management functions
    async function addVariant() {
        const splitOptions = (value: string) =>
            value
                .split(/[,/]/)
                .map((option) => option.trim())
                .filter(Boolean)
        const normalizeSingle = (value: string) => value.trim()

        if (!newVariant.size.trim() && !newVariant.color.trim()) {
            toast({
                title: "Error",
                description: "Either size or color is required",
                variant: "destructive",
            })
            return
        }

        const sizes = splitOptions(newVariant.size)
        const colors = splitOptions(newVariant.color)
        const resolvedSizes = sizes.length ? sizes : [""]
        const resolvedColors = colors.length ? colors : [""]

        const variantsPayload = resolvedSizes.flatMap((size) =>
            resolvedColors.map((color) => ({
                sku: normalizeSingle(newVariant.sku) || null,
                size: size || null,
                color: color || null,
                colorHex: normalizeSingle(newVariant.colorHex) || null,
                priceAdjustment: Number(newVariant.priceAdjustment),
                stockQuantity: Number(newVariant.stockQuantity),
                lowStockThreshold: Number(newVariant.lowStockThreshold),
                isActive: newVariant.isActive,
            }))
        )

        try {
            const res = await fetch(`/api/admin/products/${productId}/variants`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    variants: variantsPayload,
                }),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to add variant")
            }

            // Refresh variants
            const variantsRes = await fetch(`/api/admin/products/${productId}/variants`)
            const variantsBody = await variantsRes.json()
            setVariants(variantsBody.variants || [])

            // Reset form
            setNewVariant({
                sku: "",
                size: "",
                color: "",
                colorHex: "",
                priceAdjustment: "0",
                stockQuantity: "0",
                lowStockThreshold: "5",
                isActive: true,
            })
            setShowNewVariant(false)
            
            toast({
                title: "Variant added",
                description: "Product variant has been added successfully.",
            })
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to add variant",
                variant: "destructive",
            })
        }
    }

    async function deleteVariant(variantId: string) {
        if (!confirm("Delete this variant?")) return

        try {
            const res = await fetch(`/api/admin/products/${productId}/variants/${variantId}`, {
                method: "DELETE",
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to delete variant")
            }

            setVariants(variants.filter(v => v.id !== variantId))
            
            toast({
                title: "Variant deleted",
                description: "Product variant has been removed.",
            })
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to delete variant",
                variant: "destructive",
            })
        }
    }

    async function updateVariantStock(variantId: string, stockQuantity: number) {
        try {
            const res = await fetch(`/api/admin/products/${productId}/variants/${variantId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ stockQuantity }),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || "Failed to update stock")
            }

            // Update local state
            setVariants(variants.map(v => 
                v.id === variantId ? { ...v, stock_quantity: stockQuantity } : v
            ))
        } catch (e: any) {
            toast({
                title: "Error",
                description: e?.message || "Failed to update stock",
                variant: "destructive",
            })
        }
    }

    if (loading) {
        return (
            <div className="rounded-lg border bg-background p-4">
                <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="rounded-lg border bg-background p-4">
                <p className="text-sm text-muted-foreground">Product not found.</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Basic Information */}
            <div className="rounded-lg border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="font-medium">Basic Information</h2>
                        <p className="text-sm text-muted-foreground">Core details and visibility.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {savedMsg ? (
                            <span className="text-xs text-muted-foreground">{savedMsg}</span>
                        ) : null}
                        <Button type="button" variant="luxury" onClick={onSave} disabled={saving || !name.trim()}>
                            {saving ? "Saving..." : "Save"}
                        </Button>
                    </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="name">Product Name</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Slug</Label>
                        <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="sku">SKU</Label>
                        <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="basePrice">Base Price</Label>
                        <Input
                            id="basePrice"
                            value={basePrice}
                            onChange={(e) => setBasePrice(e.target.value)}
                            inputMode="decimal"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="category">Category</Label>
                        <Select value={categoryId || "none"} onValueChange={(value) => setCategoryId(value === "none" ? "" : value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No category</SelectItem>
                                {categories.map((category) => (
                                    <SelectItem key={category.id} value={category.id}>
                                        {category.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="brand">Brand</Label>
                        <Input id="brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="material">Material</Label>
                        <Input id="material" value={material} onChange={(e) => setMaterial(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="careInstructions">Care Instructions</Label>
                        <Input
                            id="careInstructions"
                            value={careInstructions}
                            onChange={(e) => setCareInstructions(e.target.value)}
                        />
                    </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="shortDescription">Short Description</Label>
                        <textarea
                            id="shortDescription"
                            value={shortDescription}
                            onChange={(e) => setShortDescription(e.target.value)}
                            rows={3}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        />
                    </div>
                </div>

                <div className="mt-6 grid gap-3 md:grid-cols-4">
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                        />
                        Active
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={isFeatured}
                            onChange={(e) => setIsFeatured(e.target.checked)}
                        />
                        Featured
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={isNewArrival}
                            onChange={(e) => setIsNewArrival(e.target.checked)}
                        />
                        New Arrival
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={isBestSeller}
                            onChange={(e) => setIsBestSeller(e.target.checked)}
                        />
                        Best Seller
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={isShop}
                            onChange={(e) => setIsShop(e.target.checked)}
                        />
                        Shop
                    </label>
                </div>

                {error ? (
                    <p className="mt-4 text-sm text-red-600">{error}</p>
                ) : null}
            </div>

            {/* Product Images */}
            <div className="rounded-lg border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="font-medium">Product Images</h2>
                        <p className="text-sm text-muted-foreground">Manage product photos and gallery.</p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {images.length} image{images.length !== 1 ? 's' : ''}
                    </div>
                </div>

                {/* Debug info - remove in production */}
                {process.env.NODE_ENV === 'development' && (
                    <div className="mt-2 p-2 bg-gray-100 rounded text-xs">
                        <strong>Debug:</strong> Images count: {images.length} | 
                        URLs: {images.map(img => img.url.split('/').pop()).join(', ')}
                    </div>
                )}

                {/* Existing Images */}
                {images.length > 0 && (
                    <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3" key={`images-${images.length}-${Date.now()}`}>
                        {images.map((image, index) => (
                            <div key={`${image.id}-${image.url}-${index}`} className="relative rounded-lg border p-2">
                                <div className="relative h-32 w-full overflow-hidden rounded">
                                    <SafeImage
                                        src={image.url}
                                        alt={image.alt_text || "Product image"}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className="object-cover"
                                        key={`img-${image.id}-${image.url}`}
                                    />
                                </div>
                                <div className="mt-2 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {image.is_primary && (
                                            <Badge variant="secondary" className="text-xs">
                                                <Star className="mr-1 h-3 w-3" />
                                                Primary
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {!image.is_primary && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => setPrimaryImage(image.id)}
                                                title="Set as primary"
                                            >
                                                <Star className="h-3 w-3" />
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setReplacingImageId(image.id)}
                                            title="Replace image"
                                        >
                                            <RefreshCw className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => deleteImage(image.id)}
                                            title="Delete image"
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Add New Image */}
                <div className="mt-4 space-y-4 rounded-lg border border-dashed p-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">
                            {replacingImageId ? "Replace Image" : "Add New Image"}
                        </h3>
                        <div className="flex items-center gap-2">
                            {replacingImageId && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setReplacingImageId(null)}
                                >
                                    Cancel Replace
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant={uploadMethod === "upload" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setUploadMethod("upload")}
                            >
                                Upload File
                            </Button>
                            <Button
                                type="button"
                                variant={uploadMethod === "url" ? "default" : "outline"}
                                size="sm"
                                onClick={() => setUploadMethod("url")}
                            >
                                From URL
                            </Button>
                        </div>
                    </div>

                    {replacingImageId && (
                        <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                            You are replacing an existing image. The old image will be removed.
                        </div>
                    )}

                    {/* Alt Text Input (shared) */}
                    <div className="space-y-2">
                        <Label htmlFor="newImageAlt">Alt Text (optional)</Label>
                        <Input
                            id="newImageAlt"
                            value={newImageAlt}
                            onChange={(e) => setNewImageAlt(e.target.value)}
                            placeholder="Describe the image for accessibility"
                        />
                    </div>

                    {uploadMethod === "upload" ? (
                        /* File Upload Method */
                        <FileUpload
                            onUpload={handleFileUpload}
                            onError={handleUploadError}
                            maxSize={5 * 1024 * 1024} // 5MB
                            uploadType="products"
                        />
                    ) : (
                        /* URL Method */
                        <div className="space-y-3">
                            <div className="space-y-2">
                                <Label htmlFor="newImageUrl">Image URL</Label>
                                <Input
                                    id="newImageUrl"
                                    value={newImageUrl}
                                    onChange={(e) => setNewImageUrl(e.target.value)}
                                    placeholder="https://images.unsplash.com/photo-example.jpg"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Must be a valid HTTPS URL. Recommended: Unsplash, Shopify CDN, or AWS S3
                                </p>
                            </div>
                            <Button 
                                onClick={replacingImageId ? 
                                    () => replaceImage(replacingImageId, newImageUrl.trim()) : 
                                    addImageFromUrl
                                } 
                                disabled={!newImageUrl.trim()}
                            >
                                <Upload className="mr-2 h-4 w-4" />
                                {replacingImageId ? "Replace Image from URL" : "Add Image from URL"}
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Product Variants */}
            <div className="rounded-lg border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="font-medium">Product Variants</h2>
                        <p className="text-sm text-muted-foreground">Manage sizes, colors, and inventory.</p>
                    </div>
                    <Button onClick={() => setShowNewVariant(true)} disabled={showNewVariant}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Variant
                    </Button>
                </div>

                {/* Existing Variants */}
                {variants.length > 0 && (
                    <div className="mt-4 space-y-3">
                        {variants.map((variant) => (
                            <div key={variant.id} className="rounded-lg border p-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                {variant.size && (
                                                    <Badge variant="outline">Size: {variant.size}</Badge>
                                                )}
                                                {variant.color && (
                                                    <Badge variant="outline">
                                                        {variant.color_hex && (
                                                            <div
                                                                className="mr-1 h-3 w-3 rounded-full border"
                                                                style={{ backgroundColor: variant.color_hex }}
                                                            />
                                                        )}
                                                        {variant.color}
                                                    </Badge>
                                                )}
                                                {variant.sku && (
                                                    <Badge variant="secondary">SKU: {variant.sku}</Badge>
                                                )}
                                            </div>
                                            <div className="mt-1 text-sm text-muted-foreground">
                                                Price adjustment: ${variant.price_adjustment || 0} • 
                                                Stock: {variant.stock_quantity || 0}
                                                {!variant.is_active && " • Inactive"}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="number"
                                            value={variant.stock_quantity || 0}
                                            onChange={(e) => updateVariantStock(variant.id, Number(e.target.value))}
                                            className="w-20"
                                            min="0"
                                        />
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => deleteVariant(variant.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Add New Variant Form */}
                {showNewVariant && (
                    <div className="mt-4 space-y-4 rounded-lg border border-dashed p-4">
                        <h3 className="text-sm font-medium">Add New Variant</h3>
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                            <div className="space-y-2">
                                <Label htmlFor="newVariantSku">SKU (optional)</Label>
                                <Input
                                    id="newVariantSku"
                                    value={newVariant.sku}
                                    onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })}
                                    placeholder="e.g. KL-DRS-001-M"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newVariantSize">Size</Label>
                                <Input
                                    id="newVariantSize"
                                    value={newVariant.size}
                                    onChange={(e) => setNewVariant({ ...newVariant, size: e.target.value })}
                                    placeholder="e.g. M"
                                />
                                <p className="text-xs text-muted-foreground">Enter one size per variant.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newVariantColor">Color</Label>
                                <div className="flex items-center gap-3">
                                    <Input
                                        id="newVariantColor"
                                        value={newVariant.color}
                                        onChange={(e) => setNewVariant({ ...newVariant, color: e.target.value })}
                                        placeholder="e.g. Black"
                                    />
                                    <div
                                        className="h-8 w-8 rounded-full border"
                                        style={{ backgroundColor: resolveColorHex(newVariant.color, newVariant.colorHex) || "transparent" }}
                                        title={newVariant.color || "Color preview"}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">Enter one color per variant.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newVariantColorHex">Color Hex (optional)</Label>
                                <Input
                                    id="newVariantColorHex"
                                    value={newVariant.colorHex}
                                    onChange={(e) => setNewVariant({ ...newVariant, colorHex: e.target.value })}
                                    placeholder="#000000"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newVariantPriceAdjustment">Price Adjustment</Label>
                                <Input
                                    id="newVariantPriceAdjustment"
                                    type="number"
                                    step="0.01"
                                    value={newVariant.priceAdjustment}
                                    onChange={(e) => setNewVariant({ ...newVariant, priceAdjustment: e.target.value })}
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newVariantStock">Stock Quantity</Label>
                                <Input
                                    id="newVariantStock"
                                    type="number"
                                    min="0"
                                    value={newVariant.stockQuantity}
                                    onChange={(e) => setNewVariant({ ...newVariant, stockQuantity: e.target.value })}
                                    placeholder="0"
                                />
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button onClick={addVariant}>Add Variant</Button>
                            <Button variant="outline" onClick={() => setShowNewVariant(false)}>
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
