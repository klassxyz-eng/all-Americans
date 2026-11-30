"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HeroSlide {
    id: string;
    imageUrl: string;
    videoUrl?: string;
    mediaType?: "image" | "video";
    title: string;
    subtitle: string;
    cta: string;
    link: string;
}

interface HeroCarouselProps {
    slides: HeroSlide[];
    autoPlayInterval?: number;
}

export function HeroCarousel({
    slides,
    autoPlayInterval = 5000,
}: HeroCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [touchStartX, setTouchStartX] = useState<number | null>(null);

    const goToNext = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, [slides.length]);

    const goToPrev = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    }, [slides.length]);

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStartX(e.touches[0]?.clientX ?? null);
        setIsPaused(true);
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX !== null && slides.length > 1) {
            const deltaX = touchStartX - (e.changedTouches[0]?.clientX ?? touchStartX);
            if (Math.abs(deltaX) > 40) {
                if (deltaX > 0) goToNext();
                else goToPrev();
            }
        }
        setTouchStartX(null);
        setIsPaused(false);
    };

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };

    useEffect(() => {
        if (isPaused || slides.length <= 1) return;

        const interval = setInterval(goToNext, autoPlayInterval);
        return () => clearInterval(interval);
    }, [isPaused, goToNext, autoPlayInterval, slides.length]);

    if (slides.length === 0) return null;

    const currentSlide = slides[currentIndex];

    return (
        <section
            className="relative h-[60vh] md:h-[80vh] lg:h-[90vh] overflow-hidden bg-muted touch-pan-y"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Slides */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentSlide.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="absolute inset-0"
                >
                    {currentSlide.mediaType === "video" && currentSlide.videoUrl ? (
                        <video
                            src={currentSlide.videoUrl}
                            className="h-full w-full object-cover"
                            autoPlay
                            muted
                            loop
                            playsInline
                        />
                    ) : (
                        <Image
                            src={currentSlide.imageUrl}
                            alt={currentSlide.title}
                            fill
                            priority
                            className="object-cover"
                            sizes="100vw"
                        />
                    )}
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                </motion.div>
            </AnimatePresence>

            {/* Content */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="container mx-auto px-4">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -30 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-center text-white max-w-3xl mx-auto"
                        >
                            <h2 className="text-sm md:text-base uppercase tracking-[0.3em] mb-4 font-medium">
                                {currentSlide.subtitle}
                            </h2>
                            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-semibold mb-6 leading-tight">
                                {currentSlide.title}
                            </h1>
                            <Button
                                asChild
                                variant="luxury-outline"
                                size="xl"
                                className="border-white text-white hover:bg-white hover:text-luxury-charcoal"
                            >
                                <Link href={currentSlide.link}>{currentSlide.cta}</Link>
                            </Button>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Navigation arrows */}
            {slides.length > 1 && (
                <>
                    <button
                        onClick={goToPrev}
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-white/80 hover:text-white transition-colors hidden md:block"
                        aria-label="Previous slide"
                    >
                        <ChevronLeft className="h-10 w-10" />
                    </button>
                    <button
                        onClick={goToNext}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white/80 hover:text-white transition-colors hidden md:block"
                        aria-label="Next slide"
                    >
                        <ChevronRight className="h-10 w-10" />
                    </button>
                </>
            )}

            {/* Dot indicators with accessible 44px mobile touch targets */}
            {slides.length > 1 && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1">
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => goToSlide(index)}
                            className="p-2.5 flex items-center justify-center"
                            aria-label={`Go to slide ${index + 1}`}
                        >
                            <span
                                className={cn(
                                    "block h-2 rounded-full transition-all duration-300",
                                    index === currentIndex
                                        ? "bg-white w-8"
                                        : "bg-white/50 hover:bg-white/80 w-2"
                                )}
                            />
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}
