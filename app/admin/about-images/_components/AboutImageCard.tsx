"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { SafeImage } from "@/components/ui/safe-image";
import { Upload, Link, Loader2, Check } from "lucide-react";
import { AboutImage } from "@/lib/types";
import { uploadAboutImage, deleteAboutImage } from "@/lib/supabase/uploadImage";

interface AboutImageCardProps {
    positionKey: string;
    label: string;
    description: string;
    currentImage?: AboutImage;
    onSave: (image: Partial<AboutImage>) => Promise<void>;
}

export function AboutImageCard({
    positionKey,
    label,
    description,
    currentImage,
    onSave,
}: AboutImageCardProps) {
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [mode, setMode] = useState<"url" | "upload">(currentImage?.sourceType || "url");
    const [urlInput, setUrlInput] = useState(currentImage?.imageUrl || "");
    const [altText, setAltText] = useState(currentImage?.altText || "");
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(currentImage?.imageUrl || "");

    useEffect(() => {
        if (currentImage) {
            setPreviewUrl(currentImage.imageUrl);
            setUrlInput(currentImage.imageUrl);
            setAltText(currentImage.altText || "");
            setMode(currentImage.sourceType || "url");
        }
    }, [currentImage]);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            // Delete old storage image if exists
            if (currentImage?.storagePath) {
                try {
                    await deleteAboutImage(currentImage.storagePath);
                } catch (err) {
                    console.warn("Could not delete old image:", err);
                }
            }

            const { path, publicUrl } = await uploadAboutImage(file, positionKey);
            setPreviewUrl(publicUrl);

            // Save immediately after upload
            await onSave({
                positionKey,
                imageUrl: publicUrl,
                altText,
                sourceType: "upload",
                storagePath: path,
            });

            toast({
                title: "Success",
                description: "Image uploaded and saved successfully",
            });
        } catch (error) {
            console.error("Upload error:", error);
            toast({
                title: "Upload Failed",
                description: error instanceof Error ? error.message : "Failed to upload image",
                variant: "destructive",
            });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const handleUrlSave = async () => {
        if (!urlInput.trim()) {
            toast({
                title: "Error",
                description: "Please enter a valid URL",
                variant: "destructive",
            });
            return;
        }

        setIsSaving(true);
        try {
            // Delete old storage image if switching from upload to URL
            if (currentImage?.storagePath && currentImage.sourceType === "upload") {
                try {
                    await deleteAboutImage(currentImage.storagePath);
                } catch (err) {
                    console.warn("Could not delete old image:", err);
                }
            }

            await onSave({
                positionKey,
                imageUrl: urlInput,
                altText,
                sourceType: "url",
                storagePath: undefined,
            });

            setPreviewUrl(urlInput);
            toast({
                title: "Success",
                description: "Image URL saved successfully",
            });
        } catch (error) {
            console.error("Save error:", error);
            toast({
                title: "Save Failed",
                description: "Failed to save image URL",
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="overflow-hidden rounded-lg border bg-background shadow-sm">
            {/* Header */}
            <div className="border-b px-4 py-3">
                <h3 className="text-base font-medium">{label}</h3>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
                {/* Image Preview */}
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
                    {previewUrl ? (
                        <SafeImage
                            src={previewUrl}
                            alt={altText || label}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 300px"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                            No image
                        </div>
                    )}
                    {isUploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <Loader2 className="h-8 w-8 animate-spin text-white" />
                        </div>
                    )}
                </div>

                {/* Mode Toggle */}
                <div className="flex rounded-md border">
                    <button
                        type="button"
                        onClick={() => setMode("url")}
                        className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium transition-colors ${mode === "url"
                                ? "bg-secondary text-secondary-foreground"
                                : "hover:bg-accent"
                            }`}
                    >
                        <Link className="h-3 w-3" />
                        URL
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode("upload")}
                        className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium transition-colors border-l ${mode === "upload"
                                ? "bg-secondary text-secondary-foreground"
                                : "hover:bg-accent"
                            }`}
                    >
                        <Upload className="h-3 w-3" />
                        Upload
                    </button>
                </div>

                {/* URL Mode */}
                {mode === "url" && (
                    <div className="space-y-3">
                        <div>
                            <Label htmlFor={`url-${positionKey}`} className="text-xs">
                                Image URL
                            </Label>
                            <Input
                                id={`url-${positionKey}`}
                                placeholder="https://..."
                                value={urlInput}
                                onChange={(e) => setUrlInput(e.target.value)}
                                className="mt-1 text-sm"
                            />
                        </div>
                        <div>
                            <Label htmlFor={`alt-${positionKey}`} className="text-xs">
                                Alt Text
                            </Label>
                            <Input
                                id={`alt-${positionKey}`}
                                placeholder="Image description..."
                                value={altText}
                                onChange={(e) => setAltText(e.target.value)}
                                className="mt-1 text-sm"
                            />
                        </div>
                        <Button
                            size="sm"
                            onClick={handleUrlSave}
                            disabled={isSaving}
                            className="w-full"
                        >
                            {isSaving ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Check className="mr-2 h-4 w-4" />
                            )}
                            Save URL
                        </Button>
                    </div>
                )}

                {/* Upload Mode */}
                {mode === "upload" && (
                    <div className="space-y-3">
                        <div>
                            <Label htmlFor={`alt-upload-${positionKey}`} className="text-xs">
                                Alt Text
                            </Label>
                            <Input
                                id={`alt-upload-${positionKey}`}
                                placeholder="Image description..."
                                value={altText}
                                onChange={(e) => setAltText(e.target.value)}
                                className="mt-1 text-sm"
                            />
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="w-full"
                        >
                            {isUploading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Upload className="mr-2 h-4 w-4" />
                            )}
                            {isUploading ? "Uploading..." : "Choose File"}
                        </Button>
                        <p className="text-xs text-muted-foreground text-center">
                            JPEG, PNG, or WebP • Max 5MB
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
