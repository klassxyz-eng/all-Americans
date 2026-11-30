"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Upload, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SafeImage } from "@/components/ui/safe-image"
import { FileUpload } from "@/components/ui/file-upload"
import { useToast } from "@/components/ui/use-toast"
import { isValidImageUrl, suggestBetterImageUrl } from "@/lib/image-utils"

type Category = {
    id: string
    name: string
    slug: string
}

export function NewCategoryForm() {
    const router = useRouter()
    const { toast } = useToast()

    const [name, setName] = React.useState("")
    const [slug, setSlug] = React.useState("")
    const [description, setDescription] = React.useState("")
    const [parentId, setParentId] = React.useState("")
    const [displayOrder, setDisplayOrder] = React.useState("0")
    const [isActive, setIsActive] = React.useState(true)
    const [imageUrl, setImageUrl] = React.useState("")

    const [loading, setLoading] = React.useState(false)
    const [error, setError] = React.useState<string | null>(null)
    const [parentCategories, setParentCategories] = React.useState<Category[]>([])

    // Image management
    const [newImageUrl, setNewImageUrl] = React.useState("")
    const [uploadMethod, setUploadMethod] = React.useState<"url" | "upload">("upload")

    // Load parent categories on mount
    React.useEffect(() => {
        async function loadCategories() {
            try {
                const res = await fetch("/api/admin/categories?includeInactive=true")
                const body = await res.json()
                setParentCategories(body.categories || [])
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
            description: description.trim() || undefined,
            parentId: parentId === "none" ? undefined : (parentId || undefined),
            displayOrder: Number(displayOrder) || 0,
            isActive,
            imageUrl: imageUrl.trim() || undefined,
        }

        try {
            const res = await fetch("/api/admin/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })

            const body = await res.json().catch(() => ({}))
            if (!res.ok) {
                throw new Error(body?.error || "Failed to create category")
            }

            toast({
                title: "Category created",
                description: "Category has been created successfully.",
            })

            router.push("/admin/categories")
            router.refresh()
        } catch (err: any) {
            setError(err?.message || "Failed to create category")
            toast({
                title: "Error",
                description: err?.message || "Failed to create category",
                variant: "destructive",
            })
            setLoading(false)
        }
    }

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

        setImageUrl(newImageUrl.trim())
        setNewImageUrl("")
        
        toast({
            title: "Image URL set",
            description: "Category image URL has been set.",
        })
    }

    async function handleFileUpload(url: string) {
        setImageUrl(url)
        
        toast({
            title: "Image uploaded",
            description: "Category image has been uploaded.",
        })
    }

    function handleUploadError(error: string) {
        toast({
            title: "Upload Error",
            description: error,
            variant: "destructive",
        })
    }

    function removeImage() {
        setImageUrl("")
        toast({
            title: "Image removed",
            description: "Category image has been removed.",
        })
    }

    const disabled = loading || !name.trim()

    return (
        <form onSubmit={onSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="rounded-lg border bg-background p-4">
                <div className="mb-4">
                    <h2 className="font-medium">Basic Information</h2>
                    <p className="text-sm text-muted-foreground">Category details and organization.</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="name">Category Name *</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Dresses"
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

                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Brief description of this category"
                            autoComplete="off"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="parent">Parent Category</Label>
                        <Select value={parentId || "none"} onValueChange={(value) => setParentId(value === "none" ? "" : value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select parent category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No parent (top level)</SelectItem>
                                {parentCategories.map((category) => (
                                    <SelectItem key={category.id} value={category.id}>
                                        {category.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="displayOrder">Display Order</Label>
                        <Input
                            id="displayOrder"
                            type="number"
                            value={displayOrder}
                            onChange={(e) => setDisplayOrder(e.target.value)}
                            placeholder="0"
                            min="0"
                        />
                        <p className="text-xs text-muted-foreground">
                            Lower numbers appear first
                        </p>
                    </div>
                </div>

                <div className="mt-6">
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                        />
                        Active
                    </label>
                </div>

                {error ? (
                    <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                        <strong>Error:</strong> {error}
                    </div>
                ) : null}
            </div>

            {/* Category Image */}
            <div className="rounded-lg border bg-background p-4">
                <div className="mb-4">
                    <h2 className="font-medium">Category Image</h2>
                    <p className="text-sm text-muted-foreground">Featured image for this category (optional).</p>
                </div>

                {/* Current Image */}
                {imageUrl && (
                    <div className="mb-4">
                        <div className="relative h-32 w-48 overflow-hidden rounded-lg border">
                            <SafeImage
                                src={imageUrl}
                                alt={name || "Category image"}
                                fill
                                sizes="192px"
                                className="object-cover"
                            />
                        </div>
                        <div className="mt-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={removeImage}
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Remove Image
                            </Button>
                        </div>
                    </div>
                )}

                {/* Add Image */}
                <div className="space-y-4 rounded-lg border border-dashed p-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">
                            {imageUrl ? "Replace Image" : "Add Image"}
                        </h3>
                        <div className="flex items-center gap-2">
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

                    {uploadMethod === "upload" ? (
                        /* File Upload Method */
                        <FileUpload
                            onUpload={handleFileUpload}
                            onError={handleUploadError}
                            maxSize={5 * 1024 * 1024} // 5MB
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
                            <Button type="button" onClick={addImageFromUrl} disabled={!newImageUrl.trim()}>
                                <Upload className="mr-2 h-4 w-4" />
                                Set Image URL
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Create a new category to organize your products.
                </p>
                <Button type="submit" variant="luxury" disabled={disabled}>
                    {loading ? "Creating..." : "Create Category"}
                </Button>
            </div>
        </form>
    )
}