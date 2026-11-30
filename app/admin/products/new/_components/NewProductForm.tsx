"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"

type Category = {
    id: string
    name: string
    slug: string
}

export function NewProductForm() {
    const router = useRouter()
    const { toast } = useToast()

    // Basic product fields
    const [name, setName] = React.useState("")
    const [slug, setSlug] = React.useState("")
    const [sku, setSku] = React.useState("")
    const [basePrice, setBasePrice] = React.useState("")
    const [categoryId, setCategoryId] = React.useState("")

    // Additional fields
    const [shortDescription, setShortDescription] = React.useState("")
    const [description, setDescription] = React.useState("")
    const [brand, setBrand] = React.useState("")
    const [material, setMaterial] = React.useState("")
    const [careInstructions, setCareInstructions] = React.useState("")

    // Status flags
    const [isActive, setIsActive] = React.useState(false)
    const [isFeatured, setIsFeatured] = React.useState(false)
    const [isNewArrival, setIsNewArrival] = React.useState(true)
    const [isBestSeller, setIsBestSeller] = React.useState(false)
    const [isShop, setIsShop] = React.useState(false)

    const [loading, setLoading] = React.useState(false)
    const [error, setError] = React.useState<string | null>(null)
    const [categories, setCategories] = React.useState<Category[]>([])

    // Load categories on mount
    React.useEffect(() => {
        async function loadCategories() {
            try {
                const res = await fetch("/api/admin/categories")
                const body = await res.json()
                setCategories(body.categories || [])
            } catch (e) {
                console.error("Failed to load categories:", e)
            }
        }
        loadCategories()
    }, [])

    // Auto-generate slug from name
    React.useEffect(() => {
        if (name && !slug) {
            const autoSlug = name
                .toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .replace(/-+/g, '-')
                .trim()
            setSlug(autoSlug)
        }
    }, [name, slug])

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        setLoading(true)

        const payload = {
            name: name.trim(),
            slug: slug.trim() || undefined,
            sku: sku.trim() || undefined,
            basePrice: basePrice ? Number(basePrice) : 0,
            categoryId: categoryId === "none" ? undefined : (categoryId || undefined),
            shortDescription: shortDescription.trim() || undefined,
            description: description.trim() || undefined,
            brand: brand.trim() || undefined,
            material: material.trim() || undefined,
            careInstructions: careInstructions.trim() || undefined,
            isActive,
            isFeatured,
            isNewArrival,
            isBestSeller,
            isShop,
        }

        try {
            const res = await fetch("/api/admin/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            const body = await res.json().catch(() => ({}))
            if (!res.ok) {
                throw new Error(body?.error || "Failed to create product")
            }

            router.push(`/admin/products/${body.id}/edit`)
            
            // Force a hard refresh of the products page cache
            await fetch('/api/admin/products', { 
                method: 'GET',
                cache: 'no-store',
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache'
                }
            })
            
            router.refresh()
            
            toast({
                title: "Product created",
                description: "Product has been created successfully. You can now add images and variants.",
            })
        } catch (err: any) {
            setError(err?.message || "Failed to create product")
            toast({
                title: "Error",
                description: err?.message || "Failed to create product",
                variant: "destructive",
            })
            setLoading(false)
        }
    }

    const disabled = loading || !name.trim()

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="rounded-lg border bg-background p-4">
                <div className="mb-4">
                    <h2 className="font-medium">Basic Information</h2>
                    <p className="text-sm text-muted-foreground">Core product details and pricing.</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="name">Product Name *</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Silk Wrap Dress"
                            autoComplete="off"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Slug</Label>
                        <Input
                            id="slug"
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            placeholder="auto-generated from name"
                            autoComplete="off"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="sku">SKU (Optional)</Label>
                        <Input
                            id="sku"
                            value={sku}
                            onChange={(e) => setSku(e.target.value)}
                            placeholder="Leave blank to auto-generate (e.g. KL-DRS-4F9K)"
                            autoComplete="off"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="basePrice">Base Price</Label>
                        <Input
                            id="basePrice"
                            value={basePrice}
                            onChange={(e) => setBasePrice(e.target.value)}
                            placeholder="0.00"
                            inputMode="decimal"
                            autoComplete="off"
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
                        <Input
                            id="brand"
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder="e.g. All American Boutique"
                            autoComplete="off"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="material">Material</Label>
                        <Input
                            id="material"
                            value={material}
                            onChange={(e) => setMaterial(e.target.value)}
                            placeholder="e.g. 100% Silk"
                            autoComplete="off"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="careInstructions">Care Instructions</Label>
                        <Input
                            id="careInstructions"
                            value={careInstructions}
                            onChange={(e) => setCareInstructions(e.target.value)}
                            placeholder="e.g. Dry clean only"
                            autoComplete="off"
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
                            placeholder="Brief product summary for listings..."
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
                            placeholder="Detailed product description..."
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        />
                    </div>
                </div>

                <div className="mt-6">
                    <Label className="text-sm font-medium">Product Status</Label>
                    <div className="mt-3 grid gap-3 md:grid-cols-4">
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
                </div>

                {error ? (
                    <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                        <strong>Error:</strong> {error}
                    </div>
                ) : null}

                <div className="mt-6 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        After creating, you can add images and variants on the edit page.
                    </p>
                    <Button type="submit" variant="luxury" disabled={disabled}>
                        {loading ? "Creating..." : "Create Product"}
                    </Button>
                </div>
            </div>
        </form>
    )
}
