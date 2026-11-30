"use client";

import { ProductCard } from "./ProductCard";
import { Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductGridProps {
    products: Product[];
    loading?: boolean;
    columns?: 2 | 3 | 4;
}

export function ProductGrid({
    products,
    loading = false,
    columns = 4,
}: ProductGridProps) {
    const gridCols = {
        2: "grid-cols-2",
        3: "grid-cols-2 lg:grid-cols-3",
        4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
    };

    if (loading) {
        return (
            <div className={`grid ${gridCols[columns]} gap-4 lg:gap-6`}>
                {[...Array(8)].map((_, i) => (
                    <ProductCardSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="text-center py-16">
                <p className="text-muted-foreground">No products found.</p>
            </div>
        );
    }

    return (
        <div className={`grid ${gridCols[columns]} gap-4 lg:gap-6`}>
            {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
            ))}
        </div>
    );
}

function ProductCardSkeleton() {
    return (
        <div className="space-y-4">
            <Skeleton className="aspect-[3/4] w-full" />
            <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </div>
        </div>
    );
}
