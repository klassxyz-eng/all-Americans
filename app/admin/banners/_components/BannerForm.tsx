"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SimpleSwitch } from "@/components/ui/simple-switch";
import { SafeImage } from "@/components/ui/safe-image";
import { HeroBanner } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

interface BannerFormProps {
    banner?: HeroBanner;
    mode: "create" | "edit";
}

export function BannerForm({ banner, mode }: BannerFormProps) {
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: banner?.title || "",
        subtitle: banner?.subtitle || "",
        description: banner?.description || "",
        imageUrl: banner?.imageUrl || "",
        videoUrl: banner?.videoUrl || "",
        mediaType: banner?.mediaType || "image",
        ctaText: banner?.ctaText || "",
        ctaLink: banner?.ctaLink || "",
        displayOrder: banner?.displayOrder || 0,
        isActive: banner?.isActive ?? true,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const isVideo = formData.mediaType === "video";
        const hasMedia = isVideo ? !!formData.videoUrl : !!formData.imageUrl;

        if (!formData.title || !formData.subtitle || !hasMedia || !formData.ctaText || !formData.ctaLink) {
            toast({
                title: "Error",
                description: "Please fill in all required fields",
                variant: "destructive",
            });

            return;
        }

        setLoading(true);

        try {
            const url = mode === "create" 
                ? "/api/admin/banners"
                : `/api/admin/banners/${banner?.id}`;
            
            const method = mode === "create" ? "POST" : "PUT";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                toast({
                    title: "Success",
                    description: `Banner ${mode === "create" ? "created" : "updated"} successfully`,
                });
                router.push("/admin/banners");
            } else {
                const error = await response.json();
                toast({
                    title: "Error",
                    description: error.error || "Something went wrong",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error saving banner:", error);
            toast({
                title: "Error",
                description: "Failed to save banner",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="mediaType">Media Type *</Label>
                        <select
                            id="mediaType"
                            value={formData.mediaType}
                            onChange={(e) =>
                                setFormData(prev => ({
                                    ...prev,
                                    mediaType: e.target.value as "image" | "video",
                                }))
                            }
                            className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                        </select>
                    </div>

                    <div>
                        <Label htmlFor="title">Title *</Label>
                        <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                            placeholder="e.g., Spring Collection"
                            required
                        />
                    </div>

                    <div>
                        <Label htmlFor="subtitle">Subtitle *</Label>
                        <Input
                            id="subtitle"
                            value={formData.subtitle}
                            onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                            placeholder="e.g., Elegance Redefined"
                            required
                        />
                    </div>

                    <div>
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Optional description for SEO"
                        />
                    </div>

                    <div>
                        <Label htmlFor="ctaText">Button Text *</Label>
                        <Input
                            id="ctaText"
                            value={formData.ctaText}
                            onChange={(e) => setFormData(prev => ({ ...prev, ctaText: e.target.value }))}
                            placeholder="e.g., Shop Now"
                            required
                        />
                    </div>

                    <div>
                        <Label htmlFor="ctaLink">Button Link *</Label>
                        <Input
                            id="ctaLink"
                            value={formData.ctaLink}
                            onChange={(e) => setFormData(prev => ({ ...prev, ctaLink: e.target.value }))}
                            placeholder="e.g., /products?category=spring-collection"
                            required
                        />
                    </div>

                    <div>
                        <Label htmlFor="displayOrder">Display Order</Label>
                        <Input
                            id="displayOrder"
                            type="number"
                            value={formData.displayOrder}
                            onChange={(e) => setFormData(prev => ({ ...prev, displayOrder: parseInt(e.target.value) || 0 }))}
                            placeholder="0"
                        />
                        <p className="text-sm text-muted-foreground mt-1">
                            Lower numbers appear first in the carousel
                        </p>
                    </div>

                    <div className="flex items-center space-x-2">
                        <SimpleSwitch
                            id="isActive"
                            checked={formData.isActive}
                            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                        />
                        <Label htmlFor="isActive">Active</Label>
                    </div>
                </div>

                {/* Right Column - Media */}
                <div className="space-y-6">
                    <div>
                        <Label>Banner Media *</Label>
                        <div className="space-y-4">
                            {formData.mediaType === "video" ? (
                                formData.videoUrl ? (
                                    <div className="relative aspect-[2/1] rounded-lg overflow-hidden bg-muted">
                                        <video
                                            src={formData.videoUrl}
                                            className="h-full w-full object-cover"
                                            muted
                                            loop
                                            playsInline
                                            controls
                                        />
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            className="absolute top-2 right-2"
                                            onClick={() => setFormData(prev => ({ ...prev, videoUrl: "" }))}
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="aspect-[2/1] rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center">
                                        <p className="text-muted-foreground">No video selected</p>
                                    </div>
                                )
                            ) : formData.imageUrl ? (
                                <div className="relative aspect-[2/1] rounded-lg overflow-hidden bg-muted">
                                    <SafeImage
                                        src={formData.imageUrl}
                                        alt="Banner preview"
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                    />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        className="absolute top-2 right-2"
                                        onClick={() => setFormData(prev => ({ ...prev, imageUrl: "" }))}
                                    >
                                        Remove
                                    </Button>
                                </div>
                            ) : (
                                <div className="aspect-[2/1] rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center">
                                    <p className="text-muted-foreground">No image selected</p>
                                </div>
                            )}
                            
                            <div className="space-y-4">
                                <p className="text-sm text-muted-foreground">
                                    Upload a {formData.mediaType} or enter {formData.mediaType} URL:
                                </p>
                                
                                {/* Simple File Upload */}
                                <div className="space-y-2">
                                    <input
                                        type="file"
                                        accept={formData.mediaType === "video" ? "video/*" : "image/*"}
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const uploadData = new FormData();
                                                uploadData.append('file', file);

                                                try {
                                                    const response = await fetch(
                                                        formData.mediaType === "video"
                                                            ? '/api/admin/upload/banner-videos'
                                                            : '/api/admin/upload/banners',
                                                        {
                                                            method: 'POST',
                                                            body: uploadData,
                                                        }
                                                    );

                                                    if (response.ok) {
                                                        const data = await response.json();
                                                        setFormData(prev => (
                                                            formData.mediaType === "video"
                                                                ? { ...prev, videoUrl: data.url }
                                                                : { ...prev, imageUrl: data.url }
                                                        ));
                                                        toast({
                                                            title: "Success",
                                                            description: `${formData.mediaType === "video" ? "Video" : "Image"} uploaded successfully`,
                                                        });
                                                    } else {
                                                        toast({
                                                            title: "Error",
                                                            description: "Failed to upload file",
                                                            variant: "destructive",
                                                        });
                                                    }
                                                } catch (error) {
                                                    toast({
                                                        title: "Error",
                                                        description: "Failed to upload file",
                                                        variant: "destructive",
                                                    });
                                                }
                                            }
                                        }}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        {formData.mediaType === "video"
                                            ? "Max 50MB • MP4, WebM"
                                            : "Max 5MB • JPG, PNG, WebP"}
                                    </p>
                                </div>
                                
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-background px-2 text-muted-foreground">Or</span>
                                    </div>
                                </div>
                                
                                <Input
                                    value={formData.mediaType === "video" ? formData.videoUrl : formData.imageUrl}
                                    onChange={(e) =>
                                        setFormData(prev =>
                                            formData.mediaType === "video"
                                                ? { ...prev, videoUrl: e.target.value }
                                                : { ...prev, imageUrl: e.target.value }
                                        )
                                    }
                                    placeholder={
                                        formData.mediaType === "video"
                                            ? "https://example.com/video.mp4"
                                            : "https://example.com/image.jpg"
                                    }
                                />
                            </div>
                        </div>
                        <div className="mt-2 text-sm text-muted-foreground">
                            {formData.mediaType === "video" ? (
                                <>
                                    <p><strong>Recommended:</strong> 1920x800px, under 30MB</p>
                                    <p>Supported formats: MP4, WebM</p>
                                </>
                            ) : (
                                <>
                                    <p><strong>Recommended:</strong> 1920x800px, under 500KB</p>
                                    <p>Supported formats: JPG, PNG, WebP</p>
                                </>
                            )}
                            <p><strong>Free image sources:</strong> Unsplash.com, Pexels.com</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4 pt-6 border-t">
                <Button type="submit" disabled={loading}>
                    {loading ? "Saving..." : mode === "create" ? "Create Banner" : "Update Banner"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/admin/banners")}
                >
                    Cancel
                </Button>
            </div>
        </form>
    );
}