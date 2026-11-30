"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    Heart,
    Minus,
    Plus,
    Share2,
    Truck,
    RotateCcw,
    Shield,
    ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { ProductReviews } from "@/components/product/ProductReviews";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { formatCurrency, cn } from "@/lib/utils";
import { Product, ProductVariant } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

interface ProductDetailProps {
    product: Product;
    relatedProducts: Product[];
}

export function ProductDetail({ product, relatedProducts }: ProductDetailProps) {
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
        null
    );
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);

    const { addItem } = useCartStore();
    const { isInWishlist, toggleItem } = useWishlistStore();
    const isWishlisted = isInWishlist(product.id);
    const { toast } = useToast();

    const colorHexMap: Record<string, string> = {
        black: "#0f0f0f",
        white: "#ffffff",
        gray: "#9ca3af",
        grey: "#9ca3af",
        navy: "#1f2a44",
        blue: "#2563eb",
        red: "#dc2626",
        green: "#16a34a",
        yellow: "#f59e0b",
        beige: "#e7d8c9",
        brown: "#8b5e34",
        tan: "#d2b48c",
        cream: "#f5efe6",
        ivory: "#f6f1e7",
        gold: "#d4af37",
        silver: "#c0c0c0",
        pink: "#ec4899",
        purple: "#7c3aed",
        orange: "#f97316",
        burgundy: "#7f1d1d",
        maroon: "#7f1d1d",
        olive: "#556b2f",
    };

    const resolveColorHex = (colorName: string, fallback?: string) => {
        if (fallback) return fallback;
        const key = colorName.trim().toLowerCase();
        return colorHexMap[key] || "";
    };

    const splitOptions = (value?: string) =>
        value
            ? value
                  .split(/[,/]/)
                  .map((option) => option.trim())
                  .filter(Boolean)
            : [];

    // Get unique colors and sizes
    const colors = Array.from(
        new Map(
            product.variants
                .flatMap((variant) => {
                    const options = splitOptions(variant.color);
                    if (!options.length) return [];
                    return options.map((option) => [
                        option,
                        { name: option, hex: resolveColorHex(option, variant.colorHex || "") },
                    ]);
                })
        ).values()
    );

    const sizes = Array.from(
        new Set(product.variants.flatMap((variant) => splitOptions(variant.size)))
    );

    // Find matching variant when color or size changes
    useEffect(() => {
        if (!product.variants.length) {
            setSelectedVariant(null);
            return;
        }

        const variant = product.variants.find((v) => {
            const colorMatches =
                !selectedColor || splitOptions(v.color).includes(selectedColor);
            const sizeMatches =
                !selectedSize || splitOptions(v.size).includes(selectedSize);

            if (selectedColor && selectedSize) {
                return colorMatches && sizeMatches;
            }

            if (selectedColor) {
                return colorMatches;
            }

            if (selectedSize) {
                return sizeMatches;
            }

            return false;
        });

        setSelectedVariant(variant || null);
    }, [selectedColor, selectedSize, product.variants]);

    // Set default selections if available
    useEffect(() => {
        if (colors.length > 0 && !selectedColor) {
            setSelectedColor(colors[0].name);
        }
        if (sizes.length > 0 && !selectedSize) {
            setSelectedSize(sizes[0]);
        }
    }, [colors, sizes, selectedColor, selectedSize]);

    const isOnSale =
        typeof product.compareAtPrice === 'number' && product.compareAtPrice > product.basePrice;

    // Use selected variant price adjustment only if variant is selected, otherwise just base price
    // But wait, usually price is shown as range or base. If variant selected, show specific price.
    // For now, let's just add adjustment.
    const finalPrice =
        product.basePrice + (selectedVariant?.priceAdjustment || 0);

    const isInStock = selectedVariant
        ? selectedVariant.stockQuantity > 0 && selectedVariant.isAvailable
        : product.variants.some((v) => v.stockQuantity > 0 && v.isAvailable);

    const handleAddToCart = () => {
        if (selectedVariant && isInStock) {
            addItem(product, selectedVariant, quantity);
        }
    };

    const handleShare = async () => {
        const url = typeof window !== 'undefined' ? window.location.href : '';

        try {
            if (navigator.share) {
                await navigator.share({
                    title: product.name,
                    text: product.shortDescription || product.name,
                    url,
                });
                return;
            }

            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(url);
                toast({
                    title: 'Link copied',
                    description: 'Product link copied to clipboard.',
                });
                return;
            }

            throw new Error('Sharing not supported');
        } catch (error: any) {
            toast({
                title: 'Unable to share',
                description: error?.message || 'Please copy the URL from the address bar.',
                variant: 'destructive',
            });
        }
    };

    return (
        <div className="min-h-screen">
            {/* Breadcrumbs */}
            <div className="bg-muted py-3">
                <div className="container mx-auto px-4">
                    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link href="/" className="hover:text-foreground">
                            Home
                        </Link>
                        <ChevronRight className="h-4 w-4" />
                        <Link href="/products" className="hover:text-foreground">
                            Products
                        </Link>
                        <ChevronRight className="h-4 w-4" />
                        <span className="text-foreground truncate max-w-[200px]">
                            {product.name}
                        </span>
                    </nav>
                </div>
            </div>

            {/* Main content */}
            <div className="container mx-auto px-4 py-8 lg:py-12">
                <div className="lg:grid lg:grid-cols-2 lg:gap-12">
                    {/* Gallery */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <ProductGallery images={product.images} />
                    </motion.div>

                    {/* Product info */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="mt-8 lg:mt-0"
                    >
                        {/* Badges */}
                        <div className="flex items-center gap-2 mb-4">
                            {product.isNewArrival && (
                                <Badge variant="new" className="uppercase tracking-wider">
                                    New Arrival
                                </Badge>
                            )}
                            {isOnSale && (
                                <Badge variant="sale" className="uppercase tracking-wider">
                                    Sale
                                </Badge>
                            )}
                        </div>

                        {/* Title */}
                        <h1 className="font-serif text-3xl lg:text-4xl font-semibold mb-2">
                            {product.name}
                        </h1>

                        {/* Rating */}
                        {(product.averageRating ?? 0) > 0 && (product.reviewCount ?? 0) > 0 && (
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <span
                                            key={i}
                                            className={cn(
                                                "text-sm",
                                                i < Math.round(product.averageRating!)
                                                    ? "text-yellow-400"
                                                    : "text-muted"
                                            )}
                                        >
                                            ★
                                        </span>
                                    ))}
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    ({product.reviewCount} reviews)
                                </span>
                            </div>
                        )}

                        {/* Price */}
                        <div className="flex items-center gap-3 mb-6">
                            <span
                                className={cn(
                                    "text-2xl font-semibold",
                                    isOnSale && "text-red-600"
                                )}
                            >
                                {formatCurrency(finalPrice)}
                            </span>
                            {isOnSale && product.compareAtPrice && (
                                <span className="text-lg text-muted-foreground line-through">
                                    {formatCurrency(product.compareAtPrice)}
                                </span>
                            )}
                        </div>

                        {/* Short description */}
                        <p className="text-muted-foreground mb-8">{product.shortDescription}</p>

                        {/* Color selector */}
                        {colors.length > 0 && (
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold uppercase tracking-wider mb-3">
                                    Color:{" "}
                                    <span className="font-normal capitalize text-muted-foreground">
                                        {selectedColor}
                                    </span>
                                </h3>
                                <div className="flex flex-wrap gap-3">
                                    {colors.map((color) => (
                                        <button
                                            key={color.name}
                                            onClick={() => setSelectedColor(color.name)}
                                            className={cn(
                                                "w-10 h-10 rounded-full border-2 transition-all",
                                                selectedColor === color.name
                                                    ? "ring-2 ring-offset-2 ring-luxury-charcoal border-transparent"
                                                    : "border-border hover:border-ring"
                                            )}
                                            style={{ backgroundColor: color.hex || "transparent" }}
                                            title={color.name}
                                        >
                                            {!color.hex && (
                                                <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                                                    {color.name.slice(0, 2)}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Size selector */}
                        {sizes.length > 0 && (
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-semibold uppercase tracking-wider">
                                        Size
                                    </h3>
                                    <button className="text-sm text-muted-foreground underline hover:text-foreground">
                                        Size Guide
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {sizes.map((size) => {
                                        const sizeVariant = product.variants.find((v) => {
                                            const sizeMatches = splitOptions(v.size).includes(size);
                                            const colorMatches =
                                                !selectedColor || splitOptions(v.color).includes(selectedColor);
                                            return sizeMatches && colorMatches;
                                        });
                                        const isAvailable =
                                            sizeVariant &&
                                            sizeVariant.stockQuantity > 0 &&
                                            sizeVariant.isAvailable;

                                        return (
                                            <button
                                                key={size}
                                                onClick={() => isAvailable && setSelectedSize(size)}
                                                disabled={!isAvailable}
                                                className={cn(
                                                    "min-w-[48px] px-4 py-3 text-sm border transition-colors",
                                                    selectedSize === size
                                                        ? "border-luxury-charcoal bg-luxury-charcoal text-white"
                                                        : isAvailable
                                                            ? "border-border hover:border-ring"
                                                            : "border-muted text-muted-foreground cursor-not-allowed line-through"
                                                )}
                                            >
                                                {size}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Quantity */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold uppercase tracking-wider mb-3">
                                Quantity
                            </h3>
                            <div className="flex items-center border border-input w-fit">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="p-3 hover:bg-accent transition-colors"
                                    aria-label="Decrease quantity"
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-12 text-center font-medium">{quantity}</span>
                                <button
                                    onClick={() =>
                                        setQuantity(
                                            Math.min(selectedVariant?.stockQuantity || 10, quantity + 1)
                                        )
                                    }
                                    className="p-3 hover:bg-accent transition-colors"
                                    aria-label="Increase quantity"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Add to cart & wishlist */}
                        <div className="flex gap-3 mb-8">
                            <Button
                                variant="luxury"
                                size="xl"
                                className="flex-1"
                                onClick={handleAddToCart}
                                disabled={!selectedVariant || !isInStock}
                            >
                                {!isInStock
                                    ? "Out of Stock"
                                    : !selectedVariant
                                        ? "Select Options"
                                        : "Add to Bag"}
                            </Button>
                            <Button
                                variant="outline"
                                size="xl"
                                onClick={() => toggleItem(product.id)}
                                className={cn(
                                    "px-4",
                                    isWishlisted && "bg-red-500/10 border-red-500/20 text-red-500"
                                )}
                            >
                                <Heart
                                    className={cn("h-5 w-5", isWishlisted && "fill-current")}
                                />
                            </Button>
                        </div>

                        {/* Stock info */}
                        {selectedVariant && selectedVariant.stockQuantity <= 5 && (
                            <p className="text-sm text-orange-600 mb-6">
                                Only {selectedVariant.stockQuantity} left in stock
                            </p>
                        )}

                        {/* Benefits */}
                        <div className="grid grid-cols-3 gap-4 py-6 border-t border-b mb-6">
                            <div className="text-center">
                                <Truck className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">Free Shipping</p>
                            </div>
                            <div className="text-center">
                                <RotateCcw className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">30-Day Returns</p>
                            </div>
                            <div className="text-center">
                                <Shield className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">Secure Checkout</p>
                            </div>
                        </div>

                        {/* Accordion details */}
                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="description">
                                <AccordionTrigger className="text-sm font-semibold uppercase tracking-wider">
                                    Description
                                </AccordionTrigger>
                                <AccordionContent className="text-muted-foreground">
                                    {product.description}
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="material">
                                <AccordionTrigger className="text-sm font-semibold uppercase tracking-wider">
                                    Material & Care
                                </AccordionTrigger>
                                <AccordionContent className="text-muted-foreground space-y-2">
                                    {product.material && <p>Material: {product.material}</p>}
                                    {product.careInstructions && (
                                        <p>Care: {product.careInstructions}</p>
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="shipping">
                                <AccordionTrigger className="text-sm font-semibold uppercase tracking-wider">
                                    Shipping & Returns
                                </AccordionTrigger>
                                <AccordionContent className="text-muted-foreground space-y-2">
                                    <p>Free in-store pickup in Freetown.</p>
                                    <p>Same-day Freetown delivery &amp; nationwide delivery across Sierra Leone available at checkout.</p>
                                    <p>
                                        Returns accepted within 14 days of delivery. Items must be
                                        unworn with tags attached.
                                    </p>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>

                        {/* Share */}
                        <div className="mt-8 pt-6 border-t">
                            <button
                                type="button"
                                onClick={handleShare}
                                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <Share2 className="h-4 w-4" />
                                Share this product
                            </button>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Reviews Section */}
            <div className="border-t">
                <div className="container mx-auto px-4 py-12">
                    <ProductReviews
                        productId={product.id}
                        averageRating={product.averageRating || 0}
                        totalReviews={product.reviewCount || 0}
                    />
                </div>
            </div>

            {/* Related products */}
            {relatedProducts.length > 0 && (
                <div className="border-t">
                    <ProductCarousel
                        title="You May Also Like"
                        products={relatedProducts}
                        viewAllLink="/products"
                    />
                </div>
            )}

            {/* Spacer for mobile sticky CTA */}
            <div className="h-20 lg:hidden" />

            {/* Sticky Mobile Add-to-Bag Bar */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-3">
                    <div className="min-w-0">
                        <p className="font-semibold text-base leading-tight">
                            {formatCurrency(finalPrice)}
                        </p>
                        {(selectedColor || selectedSize) && (
                            <p className="text-xs text-muted-foreground truncate">
                                {[selectedColor, selectedSize].filter(Boolean).join(" / ")}
                            </p>
                        )}
                    </div>
                    <Button
                        variant="luxury"
                        size="lg"
                        className="flex-1 min-h-[44px]"
                        onClick={handleAddToCart}
                        disabled={!selectedVariant || !isInStock}
                    >
                        {!isInStock
                            ? "Out of Stock"
                            : !selectedVariant
                                ? "Select Options"
                                : "Add to Bag"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
