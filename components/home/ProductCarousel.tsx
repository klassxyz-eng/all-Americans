"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Product } from "@/lib/types";

interface ProductCarouselProps {
    title: string;
    subtitle?: string;
    products: Product[];
    viewAllLink?: string;
    viewAllText?: string;
}

export function ProductCarousel({
    title,
    subtitle,
    products,
    viewAllLink,
    viewAllText = "View All",
}: ProductCarouselProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: "left" | "right") => {
        if (scrollRef.current) {
            const scrollAmount = scrollRef.current.clientWidth * 0.8;
            scrollRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            });
        }
    };

    return (
        <section className="py-16 lg:py-24">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="flex items-end justify-between mb-8">
                    <div>
                        {subtitle && (
                            <p className="text-sm uppercase tracking-widest text-muted-foreground mb-2">
                                {subtitle}
                            </p>
                        )}
                        <h2 className="font-serif text-3xl lg:text-4xl font-semibold">
                            {title}
                        </h2>
                    </div>

                    <div className="hidden md:flex items-center gap-4">
                        {viewAllLink && (
                            <Link
                                href={viewAllLink}
                                className="text-sm uppercase tracking-wider hover:underline underline-offset-4 flex items-center gap-2"
                            >
                                {viewAllText}
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        )}

                        {/* Navigation arrows */}
                        <div className="flex items-center gap-2 ml-6">
                            <button
                                onClick={() => scroll("left")}
                                className="p-2 border border-border hover:border-foreground hover:bg-foreground hover:text-background transition-colors"
                                aria-label="Previous products"
                            >
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => scroll("right")}
                                className="p-2 border border-border hover:border-foreground hover:bg-foreground hover:text-background transition-colors"
                                aria-label="Next products"
                            >
                                <ChevronRight className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Products carousel */}
                <div
                    ref={scrollRef}
                    className="flex gap-4 lg:gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4"
                >
                    {products.map((product, index) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                            className="flex-shrink-0 w-[calc(50%-0.5rem)] md:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.125rem)]"
                        >
                            <ProductCard product={product} />
                        </motion.div>
                    ))}
                </div>

                {/* Mobile view all link */}
                {viewAllLink && (
                    <div className="mt-8 text-center md:hidden">
                        <Button asChild variant="luxury-outline" size="lg">
                            <Link href={viewAllLink}>
                                {viewAllText}
                                <ArrowRight className="h-4 w-4 ml-2" />
                            </Link>
                        </Button>
                    </div>
                )}
            </div>
        </section>
    );
}
