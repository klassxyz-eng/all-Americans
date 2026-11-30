"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/store/wishlist-store";
import { useCartStore } from "@/store/cart-store";
import { formatCurrency } from "@/lib/utils";
import { Product } from "@/lib/types";
import { getWishlistProducts } from "./actions";

export default function WishlistPage() {
    const { items, removeItem, clearWishlist, syncWithServer } = useWishlistStore();
    const { addItem: addToCart, openCart } = useCartStore();
    const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        syncWithServer();
    }, [syncWithServer]);

    useEffect(() => {
        const fetchProducts = async () => {
            const ids = items.map((item) => item.productId);
            if (ids.length > 0) {
                try {
                    const products = await getWishlistProducts(ids);
                    setWishlistProducts(products);
                } catch (error) {
                    console.error("Failed to fetch wishlist products", error);
                }
            } else {
                setWishlistProducts([]);
            }
            setIsLoading(false);
        };

        fetchProducts();
    }, [items]);

    if (isLoading) {
        return (
            <div className="min-h-screen py-12 container mx-auto px-4">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-muted w-1/4 mx-auto rounded"></div>
                    <div className="h-4 bg-muted w-1/6 mx-auto rounded"></div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-12">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="aspect-[3/4] bg-muted rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (wishlistProducts.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center py-16">
                <h1 className="font-serif text-3xl font-semibold mb-4">
                    Your Wishlist is Empty
                </h1>
                <p className="text-muted-foreground mb-8">
                    Save items you love by clicking the heart icon.
                </p>
                <Button asChild variant="luxury" size="lg">
                    <Link href="/products">Start Shopping</Link>
                </Button>
            </div>
        );
    }

    const handleAddToCart = (product: Product) => {
        // Add with first available variant
        const variant = product.variants.find((v) => v.stockQuantity > 0 && v.isAvailable);
        // If no specific variant (e.g. no size/color), add product base? 
        // Our cart requires variant for products with variants. 
        // For simplicity, we try to find a variant, if not, we assume product is simple or let user choose on page.
        // Actually, better to redirect to product page if variants exist and not selected?
        // But for this quick action, we'll try to add first valid variant.

        if (variant) {
            addToCart(product, variant, 1);
            openCart();
        } else {
            // Fallback: Redirect to product page (simulated by just navigating or showing error - here we just ignore)
            // In a real app we'd probably show "Select Options" button instead of "Add to Bag" if variants are complex.
            // But the design shows "Add to Bag".
            // Let's assume we redirect if we can't auto-select.
            // Actually, let's just do nothing or log/toast.
            // But wait, the original code did: product.variants.find((v: any) => v.stockQuantity > 0)
            // So we keep that behavior.
        }
    };

    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="bg-luxury-cream py-12">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="font-serif text-4xl font-semibold mb-2">
                        My Wishlist
                    </h1>
                    <p className="text-muted-foreground">
                        {wishlistProducts.length}{" "}
                        {wishlistProducts.length === 1 ? "item" : "items"} saved
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                {/* Actions */}
                <div className="flex justify-between items-center mb-8">
                    <Link
                        href="/products"
                        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2"
                    >
                        Continue Shopping
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={clearWishlist}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                        Clear All
                    </Button>
                </div>

                {/* Wishlist grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {wishlistProducts.map((product, index) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group"
                        >
                            {/* Image */}
                            <Link href={`/products/${product.slug}`} className="block relative">
                                <div className="relative aspect-[3/4] bg-muted overflow-hidden mb-4">
                                    <Image
                                        src={product.images[0]?.imageUrl || ""}
                                        alt={product.name}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                    />

                                    {/* Remove button */}
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            removeItem(product.id);
                                        }}
                                        className="absolute top-3 right-3 p-2 bg-background rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/10 hover:text-red-500"
                                        aria-label="Remove from wishlist"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </Link>

                            {/* Info */}
                            <Link href={`/products/${product.slug}`}>
                                <h3 className="font-medium text-sm mb-1 group-hover:underline">
                                    {product.name}
                                </h3>
                            </Link>
                            <p className="font-semibold text-sm mb-3">
                                {formatCurrency(product.basePrice)}
                            </p>

                            {/* Add to cart button */}
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full gap-2"
                                onClick={() => handleAddToCart(product)}
                            >
                                <ShoppingBag className="h-4 w-4" />
                                Add to Bag
                            </Button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
