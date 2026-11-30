"use client";

import { useEffect, useState } from "react";

// Default fallback images (Unsplash URLs)
const DEFAULT_IMAGES: Record<string, { url: string; alt: string }> = {
    hero_pill_1: {
        url: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=700&q=80",
        alt: "Editorial detail",
    },
    hero_pill_2: {
        url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=700&q=80",
        alt: "Luxury layering",
    },
    hero_pill_3: {
        url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80",
        alt: "Statement accessory",
    },
    card_street_style: {
        url: "https://images.unsplash.com/photo-1521577352947-9bb58764b69a?auto=format&fit=crop&w=400&q=80",
        alt: "Street style",
    },
    circle_portrait: {
        url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80",
        alt: "Editorial portrait",
    },
    circle_statement: {
        url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
        alt: "Statement styling",
    },
    circle_centerpiece: {
        url: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80",
        alt: "Centerpiece look",
    },
    small_circle_global: {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=80",
        alt: "Global fashion",
    },
    banner_modern: {
        url: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1600&q=80",
        alt: "Modern tailoring",
    },
    signature_look: {
        url: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80",
        alt: "Signature look",
    },
    evening_statement: {
        url: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=700&q=80",
        alt: "Evening statement",
    },
    texture_focus: {
        url: "https://images.unsplash.com/photo-1475180098004-ca77a66827be?auto=format&fit=crop&w=700&q=80",
        alt: "Texture focus",
    },
};

interface AboutImageData {
    positionKey: string;
    imageUrl: string;
    altText?: string;
}

/**
 * Hook that fetches admin-configured about images and merges with defaults.
 * Extracted to keep the About page as a server component for SEO.
 */
export function useAboutImages() {
    const [images, setImages] = useState<Record<string, { url: string; alt: string }>>(DEFAULT_IMAGES);

    useEffect(() => {
        async function fetchImages() {
            try {
                const response = await fetch("/api/admin/about-images");
                if (response.ok) {
                    const data = await response.json();
                    const imageMap = { ...DEFAULT_IMAGES };

                    data.images?.forEach((img: AboutImageData) => {
                        imageMap[img.positionKey] = {
                            url: img.imageUrl,
                            alt: img.altText || DEFAULT_IMAGES[img.positionKey]?.alt || "",
                        };
                    });

                    setImages(imageMap);
                }
            } catch (error) {
                console.error("Failed to fetch about images:", error);
                // Keep using default images on error
            }
        }

        fetchImages();
    }, []);

    const getImage = (key: string) => images[key] || DEFAULT_IMAGES[key];

    return { images, getImage };
}

export { DEFAULT_IMAGES };
