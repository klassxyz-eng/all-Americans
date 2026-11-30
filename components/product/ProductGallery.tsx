"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
    images: {
        id: string;
        imageUrl: string;
        altText?: string;
    }[];
}

export function ProductGallery({ images }: ProductGalleryProps) {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [isZoomed, setIsZoomed] = useState(false);

    if (images.length === 0) {
        return (
            <div className="aspect-[3/4] bg-muted flex items-center justify-center">
                <p className="text-muted-foreground">No images available</p>
            </div>
        );
    }

    const currentImage = images[selectedIndex];

    const goToNext = () => {
        setSelectedIndex((prev) => (prev + 1) % images.length);
    };

    const goToPrev = () => {
        setSelectedIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    return (
        <>
            <div className="space-y-4">
                {/* Main image */}
                <div className="relative">
                    <div
                        className="relative aspect-[3/4] bg-muted overflow-hidden cursor-zoom-in"
                        onClick={() => setIsLightboxOpen(true)}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentImage.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="absolute inset-0"
                            >
                                <Image
                                    src={currentImage.imageUrl}
                                    alt={currentImage.altText || "Product image"}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 1024px) 100vw, 50vw"
                                    priority
                                />
                            </motion.div>
                        </AnimatePresence>

                        {/* Zoom hint */}
                        <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-2 text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                            <ZoomIn className="h-4 w-4" />
                            Click to zoom
                        </div>

                        {/* Navigation arrows */}
                        {images.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        goToPrev();
                                    }}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-background/90 hover:bg-background rounded-full shadow-lg transition-all"
                                    aria-label="Previous image"
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        goToNext();
                                    }}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-background/90 hover:bg-background rounded-full shadow-lg transition-all"
                                    aria-label="Next image"
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Thumbnails */}
                {images.length > 1 && (
                    <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                        {images.map((image, index) => (
                            <button
                                key={image.id}
                                onClick={() => setSelectedIndex(index)}
                                className={cn(
                                    "relative flex-shrink-0 w-20 h-24 bg-muted overflow-hidden transition-all",
                                    index === selectedIndex
                                        ? "ring-2 ring-luxury-charcoal"
                                        : "opacity-70 hover:opacity-100"
                                )}
                            >
                                <Image
                                    src={image.imageUrl}
                                    alt={image.altText || `Thumbnail ${index + 1}`}
                                    fill
                                    className="object-cover"
                                    sizes="80px"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Lightbox */}
            <AnimatePresence>
                {isLightboxOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black flex items-center justify-center"
                        onClick={() => setIsLightboxOpen(false)}
                    >
                        {/* Close button */}
                        <button
                            onClick={() => setIsLightboxOpen(false)}
                            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white transition-colors z-10"
                            aria-label="Close lightbox"
                        >
                            <X className="h-8 w-8" />
                        </button>

                        {/* Navigation */}
                        {images.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        goToPrev();
                                    }}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 text-white/80 hover:text-white transition-colors"
                                    aria-label="Previous image"
                                >
                                    <ChevronLeft className="h-10 w-10" />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        goToNext();
                                    }}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 text-white/80 hover:text-white transition-colors"
                                    aria-label="Next image"
                                >
                                    <ChevronRight className="h-10 w-10" />
                                </button>
                            </>
                        )}

                        {/* Image */}
                        <motion.div
                            key={currentImage.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="relative w-full h-full max-w-5xl max-h-[90vh] mx-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Image
                                src={currentImage.imageUrl}
                                alt={currentImage.altText || "Product image"}
                                fill
                                className="object-contain"
                                sizes="100vw"
                            />
                        </motion.div>

                        {/* Counter */}
                        {images.length > 1 && (
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80">
                                {selectedIndex + 1} / {images.length}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
