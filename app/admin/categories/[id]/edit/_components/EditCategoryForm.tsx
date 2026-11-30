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

type CategoryPayload = {
    id: string
    name: string
    slug: string
    description: string | null
    parent_id: string | null
    display_order: number | null
    is_active: boolean | null
    image_url: string | null
    created_at: string
    updated_at: string
}

type Category = {
    id: string
    name: string
    slug: string
}

export function EditCategoryForm({ categoryId }: { categoryId: string }) {
    const router = useRouter()
    const { toast } = useToast()

    const [loading, setLoading] = React.useState(true)
    const [saving, setSaving] = React.useState(false)
    const [error, setError] = React.useState<string | null>(null)
    const [savedMsg, setSavedMsg] = React.useState<string | null>(null)

    const [category, setCategory] = React.useState<CategoryPayload | null>(null)
    const [parentCategories, setParentCategories] = React.useState<Category[]>([])

    // Form fields
    const [name, setName] = React.useState("")
    const [slug, setSlug] = React.useState("")
    const [description, setDescription] = React.useState("")
    const [parentId, setParentId] = React.useState("")
    const [displayOrder, setDisplayOrder] = React.useState("0")
    const [isActive, setIsActive] = React.useState(true)
    const [imageUrl, setImageUrl] = React.useState("")

    // Image management
    const [newImageUrl, setNewImageUrl] = React.useState("")
    const [uploadMethod, setUploadMethod] = React.useState<"url" | "upload">("upload")

    React.useEffect(() => {
        let alive = true

        async function load() {
            setLoading(true)
            setError(null)

            try {
                // Load category data
                const categoryRes = await fetch(`/api/admin/categories/${categoryId}`)
                const categoryBody = await categoryRes.json().catch(() => ({}))
                if (!categoryRes.ok) {
                    throw new Error(categoryBody?.error || "Failed to load category")
                }

                // Load all categories for parent selection (excluding current category)
                const categoriesRes = await fetch("/api/admin/categories?includeInactive=true")
                const categoriesBody = await categoriesRes.json().catch(() => ({ categories: [] }))

                if (!alive) return

                const c = categoryBody.category as CategoryPayload
                setCategory(c)
                
                // Filter out current category and its descendants from parent options
                const availableParents = (categoriesBody.categories || []).filter(
                    (cat: Category) => cat.id !== categoryId
                )
                setParentCategories(availableParents)

                // Set form fields
                setName(c.name || "")
                setSlug(c.slug || "")
                setDescription(c.description || "")
                setParentId(c.parent_id || "")
                setDisplayOrder(String(c.display_order ?? 0))
                setIsActive(Boolean(c.is_active))
                setImageUrl(c.image_url || "")

                setLoading(false)
            } catch (e: any) {
                if (!alive) return
                setError(e?.message || "Failed to load category")
                setLoading(false)
            }
        }

        load()

        return () => {
            alive = false
        }
    }, [categoryId])

    async function onSave() {
        setSavedMsg(null)
        setError(null)
        setSaving(true)

        try {
            const payload = {
                name,
                slug,
                description,
                parentId: parentId === "none" ? null : (parentId || null),
                displayOrder: Number(displayOrder),
                isActive,
                imageUrl,
            }

            const res = await fetch(`/api/admin/categories/${categoryId}`, {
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
                title: "Category updated",
                description: "Category details have been saved successfully.",
            })
            router.refresh()
        } catch (e: any) {
            setError(e?.message || "Failed to save")
            toast({
                title: "Error",
                description: e?.message || "Failed to save category",
                variant: "destructive",
            })
        } finally {
            setSaving(false)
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
            description: "Category image URL has been updated. Don't forget to save.",
        })
    }

    async function handleFileUpload(url: string) {
        setImageUrl(url)
        
        toast({
            title: "Image uploaded",
            description: "Category image has been uploaded. Don't forget to save.",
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
            description: "Category image has been removed. Don't forget to save.",
        })
    }

    if (loading) {
        return (
            <div className="rounded-lg border bg-background p-4">
                <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
        )
    }

    if (!category) {
        return (
            <div className="rounded-lg border bg-background p-4">
                <p className="text-sm text-muted-foreground">Category not found.</p>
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
                        <p className="text-sm text-muted-foreground">Category details and organization.</p>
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
                        <Label htmlFor="name">Category Name</Label>
                        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Slug</Label>
                        <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Brief description of this category"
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
                                {parentCategories.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id}>
                                        {cat.name}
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
                            min="0"
                        />
                        <p className="text-xs text-muted-foreground">Lower numbers appear first</p>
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
                    <p className="mt-4 text-sm text-red-600">{error}</p>
                ) : null}
            </div>

            {/* Category Image */}
            <div className="rounded-lg border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h2 className="font-medium">Category Image</h2>
                        <p className="text-sm text-muted-foreground">Featured image for this category.</p>
                    </div>
                </div>

                {/* Current Image */}
                {imageUrl && (
                    <div className="mt-4">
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

                {/* Add/Replace Image */}
                <div className="mt-4 space-y-4 rounded-lg border border-dashed p-4">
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
                            <Button onClick={addImageFromUrl} disabled={!newImageUrl.trim()}>
                                <Upload className="mr-2 h-4 w-4" />
                                Set Image URL
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}