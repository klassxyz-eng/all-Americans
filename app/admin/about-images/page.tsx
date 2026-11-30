"use client";

import { useState, useEffect } from "react";
import { AboutImageCard } from "./_components/AboutImageCard";
import { AboutImage, ABOUT_IMAGE_POSITIONS } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

export default function AboutImagesPage() {
    const [images, setImages] = useState<AboutImage[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        fetchImages();
    }, []);

    const fetchImages = async () => {
        try {
            const response = await fetch("/api/admin/about-images");
            const data = await response.json();

            if (response.ok) {
                setImages(data.images || []);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to fetch about images",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error("Error fetching about images:", error);
            toast({
                title: "Error",
                description: "Failed to fetch about images",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (imageData: Partial<AboutImage>) => {
        const response = await fetch("/api/admin/about-images", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(imageData),
        });

        if (!response.ok) {
            throw new Error("Failed to save image");
        }

        const data = await response.json();

        // Update local state
        setImages((prev) => {
            const exists = prev.findIndex((img) => img.positionKey === imageData.positionKey);
            if (exists >= 0) {
                const updated = [...prev];
                updated[exists] = data.image;
                return updated;
            }
            return [...prev, data.image];
        });
    };

    const getImageForPosition = (positionKey: string) => {
        return images.find((img) => img.positionKey === positionKey);
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">About Page Images</h1>
                    <p className="text-muted-foreground">
                        Manage the images displayed on the About page
                    </p>
                </div>
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Loading images...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">About Page Images</h1>
                <p className="text-muted-foreground">
                    Manage the images displayed on the About page. You can use either a URL or upload an image for each position.
                </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Object.entries(ABOUT_IMAGE_POSITIONS).map(([key, { label, description }]) => (
                    <AboutImageCard
                        key={key}
                        positionKey={key}
                        label={label}
                        description={description}
                        currentImage={getImageForPosition(key)}
                        onSave={handleSave}
                    />
                ))}
            </div>
        </div>
    );
}
