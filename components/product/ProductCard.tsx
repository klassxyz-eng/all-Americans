"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlistStore } from "@/store/wishlist-store";
import { Product } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";

interface ProductCardProps {
    product: Product;
    index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
    const [isHovered, setIsHovered] = useState(false);
    const { isInWishlist, toggleItem } = useWishlistStore();
    const isWishlisted = isInWishlist(product.id);

    const primaryImage = product.images[0]?.imageUrl;
    const secondaryImage = product.images[1]?.imageUrl;

    // Get unique colors from variants
    const colors = Array.from(
        new Set(
            product.variants
                .filter((v) => v.colorHex)
                .map((v) => ({ color: v.color, hex: v.colorHex }))
        )
    ).slice(0, 4);

    const isOnSale = product.compareAtPrice && product.compareAtPrice > product.basePrice;

    return (
        <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="group relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Image container */}
            <Link href={`/products/${product.slug}`} className="block">
                <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                    {/* Primary image */}
                    {primaryImage && (
                        <Image
                            src={primaryImage}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            className={cn(
                                "object-cover transition-all duration-500",
                                secondaryImage && isHovered ? "opacity-0 scale-105" : "opacity-100 scale-100"
                            )}
                        />
                    )}

                    {/* Secondary image (mounted lazily on hover so mobile touch devices don't download 2x images) */}
                    {secondaryImage && isHovered && (
                        <Image
                            src={secondaryImage}
                            alt={`${product.name} - alternate view`}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            className="object-cover transition-all duration-500 absolute inset-0 opacity-100 scale-100"
                        />
                    )}

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                        {product.isNewArrival && (
                            <Badge variant="new" className="text-[10px] uppercase tracking-wider">
                                New
                            </Badge>
                        )}
                        {isOnSale && (
                            <Badge variant="sale" className="text-[10px] uppercase tracking-wider">
                                Sale
                            </Badge>
                        )}
                    </div>

                    {/* Quick view button (desktop hover only) */}
                    <div
                        className={cn(
                            "hidden md:block absolute bottom-4 left-4 right-4 transition-all duration-300",
                            isHovered
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 translate-y-4"
                        )}
                    >
                        <Button
                            variant="secondary"
                            size="sm"
                            className="w-full gap-2 backdrop-blur-sm bg-background/90 hover:bg-background"
                        >
                            <Eye className="h-4 w-4" />
                            Quick View
                        </Button>
                    </div>
                </div>
            </Link>

            {/* Wishlist button */}
            <button
                onClick={() => toggleItem(product.id)}
                className={cn(
                    "absolute top-3 right-3 p-2 rounded-full transition-all duration-300",
                    isWishlisted
                        ? "bg-red-500/10 text-red-500"
                        : "bg-background/90 text-muted-foreground hover:text-foreground"
                )}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
                <Heart
                    className={cn("h-5 w-5", isWishlisted && "fill-current")}
                />
            </button>

            {/* Product info */}
            <div className="mt-4 space-y-2">
                {/* Color swatches */}
                {colors.length > 1 && (
                    <div className="flex items-center gap-1.5">
                        {colors.map((c, i) => (
                            <div
                                key={i}
                                className="w-3.5 h-3.5 rounded-full border border-border"
                                style={{ backgroundColor: c.hex }}
                                title={c.color}
                            />
                        ))}
                        {product.variants.length > 4 && (
                            <span className="text-xs text-muted-foreground">
                                +{product.variants.length - 4}
                            </span>
                        )}
                    </div>
                )}

                {/* Product name */}
                <Link href={`/products/${product.slug}`}>
                    <h3 className="font-medium text-sm leading-tight line-clamp-2 group-hover:underline">
                        {product.name}
                    </h3>
                </Link>

                {/* Price */}
                <div className="flex items-center gap-2">
                    <span className={cn("font-semibold", isOnSale && "text-red-600")}>
                        {formatCurrency(product.basePrice)}
                    </span>
                    {isOnSale && product.compareAtPrice && (
                        <span className="text-sm text-muted-foreground line-through">
                            {formatCurrency(product.compareAtPrice)}
                        </span>
                    )}
                </div>

                {/* Rating (if available) */}
                {(product.averageRating ?? 0) > 0 && (product.reviewCount ?? 0) > 0 && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <div className="flex">
                            {[...Array(5)].map((_, i) => (
                                <span
                                    key={i}
                                    className={cn(
                                        "text-xs",
                                        i < Math.round(product.averageRating!)
                                            ? "text-yellow-400"
                                            : "text-muted"
                                    )}
                                >
                                    ★
                                </span>
                            ))}
                        </div>
                        <span className="text-xs">({product.reviewCount})</span>
                    </div>
                )}
            </div>
        </motion.article>
    );
}
