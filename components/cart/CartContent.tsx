"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Minus, Plus, X, ArrowLeft, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCarousel } from "@/components/home/ProductCarousel";
import { useCartStore } from "@/store/cart-store";
import { STANDARD_SHIPPING_RATE } from "@/lib/checkout-schemas";
import { formatCurrency } from "@/lib/utils";
import { Product } from "@/lib/types";

interface CartContentProps {
    recommendedProducts: Product[];
}

export function CartContent({ recommendedProducts }: CartContentProps) {
    const { items, updateQuantity, removeItem, getSubtotal, getItemCount } =
        useCartStore();
    const subtotal = getSubtotal();
    const itemCount = getItemCount();

    // Estimate delivery (final delivery option selected at checkout)
    const shipping = STANDARD_SHIPPING_RATE;
    const tax = 0;
    const total = subtotal + shipping + tax;

    if (items.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center py-16">
                <h1 className="font-serif text-3xl font-semibold mb-4">
                    Your Bag is Empty
                </h1>
                <p className="text-muted-foreground mb-8">
                    Looks like you haven&apos;t added anything to your bag yet.
                </p>
                <Button asChild variant="luxury" size="lg">
                    <Link href="/products">Continue Shopping</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            {/* Header */}
            <div className="bg-luxury-cream py-12">
                <div className="container mx-auto px-4">
                    <h1 className="font-serif text-4xl font-semibold text-center">
                        Shopping Bag
                    </h1>
                    <p className="text-center text-muted-foreground mt-2">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8 lg:py-12">
                <div className="lg:grid lg:grid-cols-3 lg:gap-12">
                    {/* Cart items */}
                    <div className="lg:col-span-2">
                        <div className="border-b pb-4 mb-4 hidden lg:grid lg:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                            <span>Product</span>
                            <span className="text-center">Price</span>
                            <span className="text-center">Quantity</span>
                            <span className="text-right">Total</span>
                            <span className="w-8" />
                        </div>

                        {items.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="border-b py-6 lg:grid lg:grid-cols-[2fr_1fr_1fr_1fr_auto] lg:gap-4 lg:items-center"
                            >
                                {/* Product info */}
                                <div className="flex gap-4">
                                    <Link
                                        href={`/products/${item.slug}`}
                                        className="shrink-0 block"
                                    >
                                        <div className="relative w-24 h-32 bg-muted">
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                    </Link>
                                    <div className="flex-1">
                                        <Link href={`/products/${item.slug}`}>
                                            <h3 className="font-medium hover:underline">
                                                {item.name}
                                            </h3>
                                        </Link>
                                        {(item.color || item.size) && (
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {item.color}
                                                {item.color && item.size && " / "}
                                                {item.size}
                                            </p>
                                        )}
                                        {/* Mobile price */}
                                        <p className="text-sm font-semibold mt-2 lg:hidden">
                                            {formatCurrency(item.price)}
                                        </p>
                                    </div>
                                </div>

                                {/* Desktop price */}
                                <div className="hidden lg:block text-center">
                                    {formatCurrency(item.price)}
                                </div>

                                {/* Quantity */}
                                <div className="flex items-center justify-between mt-4 lg:mt-0 lg:justify-center">
                                    <div className="flex items-center border border-input">
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            className="p-2 hover:bg-accent transition-colors"
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus className="h-3 w-3" />
                                        </button>
                                        <span className="w-10 text-center text-sm">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            disabled={item.quantity >= item.maxQuantity}
                                            className="p-2 hover:bg-accent transition-colors disabled:opacity-50"
                                            aria-label="Increase quantity"
                                        >
                                            <Plus className="h-3 w-3" />
                                        </button>
                                    </div>

                                    {/* Mobile remove */}
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="text-muted-foreground hover:text-red-500 transition-colors lg:hidden"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>

                                {/* Total */}
                                <div className="hidden lg:block text-right font-semibold">
                                    {formatCurrency(item.price * item.quantity)}
                                </div>

                                {/* Desktop remove */}
                                <button
                                    onClick={() => removeItem(item.id)}
                                    className="hidden lg:block text-muted-foreground hover:text-red-500 transition-colors"
                                    aria-label="Remove item"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </motion.div>
                        ))}

                        {/* Continue shopping */}
                        <Link
                            href="/products"
                            className="inline-flex items-center gap-2 mt-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Continue Shopping
                        </Link>
                    </div>

                    {/* Order summary */}
                    <div className="mt-8 lg:mt-0">
                        <div className="bg-muted p-6 lg:sticky lg:top-28">
                            <h2 className="font-serif text-xl font-semibold mb-6">
                                Order Summary
                            </h2>

                            {/* Promo code */}
                            <div className="mb-6">
                                <label className="text-sm font-medium mb-2 block">
                                    Promo Code
                                </label>
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Enter code"
                                        className="flex-1"
                                    />
                                    <Button variant="outline" size="default">
                                        Apply
                                    </Button>
                                </div>
                            </div>

                            {/* Totals */}
                            <div className="space-y-3 border-t pt-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>{formatCurrency(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Estimated Shipping</span>
                                    <span>{formatCurrency(shipping)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Estimated Tax</span>
                                    <span>{formatCurrency(tax)}</span>
                                </div>
                                <div className="flex justify-between font-semibold text-lg border-t pt-3 mt-3">
                                    <span>Total</span>
                                    <span>{formatCurrency(total)}</span>
                                </div>
                            </div>

                            <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                                <Tag className="h-4 w-4" />
                                Final shipping rate calculated at checkout
                            </p>

                            {/* Checkout button */}
                            <Button
                                asChild
                                variant="luxury"
                                size="xl"
                                className="w-full mt-6"
                            >
                                <Link href="/checkout">Proceed to Checkout</Link>
                            </Button>

                            {/* Payment methods */}
                            <div className="mt-6 pt-6 border-t">
                                <p className="text-xs text-muted-foreground text-center mb-3">
                                    Secure checkout with
                                </p>
                                <div className="flex justify-center gap-2">
                                    <div className="w-10 h-6 bg-muted-foreground/20 rounded" />
                                    <div className="w-10 h-6 bg-muted-foreground/20 rounded" />
                                    <div className="w-10 h-6 bg-muted-foreground/20 rounded" />
                                    <div className="w-10 h-6 bg-muted-foreground/20 rounded" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recommended products */}
            <div className="border-t">
                <ProductCarousel
                    title="You Might Also Like"
                    products={recommendedProducts}
                    viewAllLink="/products"
                />
            </div>
        </div>
    );
}
