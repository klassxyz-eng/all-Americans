"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { SafeImage } from "@/components/ui/safe-image";
import { CampaignSection } from "@/lib/types";
import { Upload, Link as LinkIcon, Loader2 } from "lucide-react";

interface CampaignSectionCardProps {
    positionKey: string;
    label: string;
    description: string;
    currentSection?: CampaignSection;
    onSave: (section: Partial<CampaignSection>) => Promise<void>;
}

export function CampaignSectionCard({
    positionKey,
    label,
    description,
    currentSection,
    onSave,
}: CampaignSectionCardProps) {
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [mode, setMode] = useState<"url" | "upload">("url");
    const [mediaType, setMediaType] = useState<"image" | "video">("image");
    const [mediaUrl, setMediaUrl] = useState("");
    const [title, setTitle] = useState("");
    const [subtitle, setSubtitle] = useState("");
    const [descriptionText, setDescriptionText] = useState("");
    const [ctaText, setCtaText] = useState("");
    const [ctaLink, setCtaLink] = useState("");
    const [imagePosition, setImagePosition] = useState<"left" | "right">("left");
    const [theme, setTheme] = useState<"light" | "dark">("light");
    const [isActive, setIsActive] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (currentSection) {
            setMediaUrl(currentSection.mediaUrl || "");
            setMediaType((currentSection.mediaType as "image" | "video") || "image");
            setTitle(currentSection.title || "");
            setSubtitle(currentSection.subtitle || "");
            setDescriptionText(currentSection.description || "");
            setCtaText(currentSection.ctaText || "");
            setCtaLink(currentSection.ctaLink || "");
            setImagePosition((currentSection.imagePosition as "left" | "right") || "left");
            setTheme((currentSection.theme as "light" | "dark") || "light");
            setIsActive(currentSection.isActive ?? true);
            setMode(currentSection.mediaUrl ? "url" : "upload");
        }
    }, [currentSection]);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const uploadType = mediaType === "video" ? "campaign-videos" : "campaign-media";
            const response = await fetch(`/api/admin/upload-signed/${uploadType}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fileName: file.name, contentType: file.type }),
            });

            if (!response.ok) {
                throw new Error("Failed to upload file");
            }

            const data = await response.json();

            if (!data?.signedUrl) {
                throw new Error("Failed to get signed upload URL");
            }

            const uploadResult = await fetch(data.signedUrl, {
                method: "PUT",
                headers: { "Content-Type": file.type },
                body: file,
            });

            if (!uploadResult.ok) {
                throw new Error("Failed to upload file to storage");
            }

            setMediaUrl(data.publicUrl);

            toast({
                title: "Success",
                description: `${mediaType === "video" ? "Video" : "Image"} uploaded successfully`,
            });
        } catch (error) {
            console.error("Upload error:", error);
            toast({
                title: "Upload Failed",
                description: error instanceof Error ? error.message : "Failed to upload file",
                variant: "destructive",
            });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const handleSave = async () => {
        if (!title.trim() || !subtitle.trim()) {
            toast({
                title: "Missing fields",
                description: "Title and subtitle are required.",
                variant: "destructive",
            });
            return;
        }

        setIsSaving(true);
        try {
            await onSave({
                positionKey,
                title,
                subtitle,
                description: descriptionText || undefined,
                mediaUrl: mediaUrl || undefined,
                mediaType,
                ctaText: ctaText || undefined,
                ctaLink: ctaLink || undefined,
                imagePosition,
                theme,
                isActive,
            });

            toast({
                title: "Saved",
                description: "Campaign section updated.",
            });
        } catch (error) {
            console.error("Save error:", error);
            toast({
                title: "Save Failed",
                description: error instanceof Error ? error.message : "Failed to save",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="overflow-hidden rounded-lg border bg-background shadow-sm">
            <div className="border-b px-4 py-3">
                <h3 className="text-base font-medium">{label}</h3>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>

            <div className="p-4 space-y-4">
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Label className="text-xs">Media Type</Label>
                        <select
                            value={mediaType}
                            onChange={(e) => setMediaType(e.target.value as "image" | "video")}
                            className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                        >
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                        </select>
                    </div>

                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-muted">
                        {mediaUrl ? (
                            mediaType === "video" ? (
                                <video
                                    src={mediaUrl}
                                    className="h-full w-full object-cover"
                                    muted
                                    loop
                                    playsInline
                                    controls
                                />
                            ) : (
                                <SafeImage
                                    src={mediaUrl}
                                    alt={title || label}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 100vw, 400px"
                                />
                            )
                        ) : (
                            <div className="flex h-full items-center justify-center text-muted-foreground">
                                No media
                            </div>
                        )}
                        {isUploading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                <Loader2 className="h-8 w-8 animate-spin text-white" />
                            </div>
                        )}
                    </div>

                    <div className="flex rounded-md border">
                        <button
                            type="button"
                            onClick={() => setMode("url")}
                            className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium transition-colors ${
                                mode === "url" ? "bg-secondary text-secondary-foreground" : "hover:bg-accent"
                            }`}
                        >
                            <LinkIcon className="h-3 w-3" />
                            URL
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("upload")}
                            className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium transition-colors border-l ${
                                mode === "upload" ? "bg-secondary text-secondary-foreground" : "hover:bg-accent"
                            }`}
                        >
                            <Upload className="h-3 w-3" />
                            Upload
                        </button>
                    </div>

                    {mode === "url" ? (
                        <div className="space-y-2">
                            <Label className="text-xs">Media URL</Label>
                            <Input
                                value={mediaUrl}
                                onChange={(e) => setMediaUrl(e.target.value)}
                                placeholder={mediaType === "video" ? "https://example.com/video.mp4" : "https://example.com/image.jpg"}
                            />
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept={mediaType === "video" ? "video/*" : "image/*"}
                                onChange={handleFileSelect}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                            />
                            <p className="text-xs text-muted-foreground">
                                {mediaType === "video" ? "Max 80MB • MP4, WebM" : "Max 8MB • JPG, PNG, WebP"}
                            </p>
                        </div>
                    )}
                </div>

                <div className="grid gap-3">
                    <div>
                        <Label className="text-xs">Title</Label>
                        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                    </div>
                    <div>
                        <Label className="text-xs">Subtitle</Label>
                        <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
                    </div>
                    <div>
                        <Label className="text-xs">Description</Label>
                        <Input value={descriptionText} onChange={(e) => setDescriptionText(e.target.value)} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <Label className="text-xs">CTA Text</Label>
                            <Input value={ctaText} onChange={(e) => setCtaText(e.target.value)} />
                        </div>
                        <div>
                            <Label className="text-xs">CTA Link</Label>
                            <Input value={ctaLink} onChange={(e) => setCtaLink(e.target.value)} />
                        </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <Label className="text-xs">Image Position</Label>
                            <select
                                value={imagePosition}
                                onChange={(e) => setImagePosition(e.target.value as "left" | "right")}
                                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="left">Left</option>
                                <option value="right">Right</option>
                            </select>
                        </div>
                        <div>
                            <Label className="text-xs">Theme</Label>
                            <select
                                value={theme}
                                onChange={(e) => setTheme(e.target.value as "light" | "dark")}
                                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="light">Light</option>
                                <option value="dark">Dark</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            id={`active-${positionKey}`}
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                        />
                        <Label htmlFor={`active-${positionKey}`} className="text-xs">
                            Active
                        </Label>
                    </div>
                </div>

                <Button onClick={handleSave} disabled={isSaving} className="w-full">
                    {isSaving ? "Saving..." : "Save Section"}
                </Button>
            </div>
        </div>
    );
}
