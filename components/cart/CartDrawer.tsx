"use client";

import Image from "next/image";
import Link from "next/link";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCartStore, CartItem } from "@/store/cart-store";
import { formatCurrency } from "@/lib/utils";

function CartItemRow({ item }: { item: CartItem }) {
    const { updateQuantity, removeItem } = useCartStore();

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex gap-4 py-4 border-b"
        >
            {/* Image */}
            <Link href={`/products/${item.slug}`} className="shrink-0">
                <div className="relative w-20 h-24 bg-muted overflow-hidden">
                    <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                    />
                </div>
            </Link>

            {/* Details */}
            <div className="flex-1 min-w-0">
                <Link href={`/products/${item.slug}`}>
                    <h4 className="font-medium text-sm truncate hover:underline">
                        {item.name}
                    </h4>
                </Link>
                {(item.size || item.color) && (
                    <p className="text-sm text-muted-foreground mt-1">
                        {item.color}
                        {item.color && item.size && " / "}
                        {item.size}
                    </p>
                )}
                <p className="font-semibold text-sm mt-1">
                    {formatCurrency(item.price)}
                </p>

                {/* Quantity controls */}
                <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-input">
                        <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 hover:bg-accent transition-colors"
                            aria-label="Decrease quantity"
                        >
                            <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.maxQuantity}
                            className="p-1.5 hover:bg-accent transition-colors disabled:opacity-50"
                            aria-label="Increase quantity"
                        >
                            <Plus className="h-3 w-3" />
                        </button>
                    </div>

                    <button
                        onClick={() => removeItem(item.id)}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="Remove item"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

export function CartDrawer() {
    const { items, isOpen, closeCart, getSubtotal, getItemCount } = useCartStore();
    const subtotal = getSubtotal();
    const itemCount = getItemCount();

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
            <SheetContent className="flex flex-col w-full sm:max-w-md">
                <SheetHeader className="border-b pb-4">
                    <SheetTitle className="flex items-center gap-2 font-serif text-xl">
                        <ShoppingBag className="h-5 w-5" />
                        Shopping Bag
                        {itemCount > 0 && (
                            <span className="text-sm font-normal text-muted-foreground">
                                ({itemCount} {itemCount === 1 ? "item" : "items"})
                            </span>
                        )}
                    </SheetTitle>
                </SheetHeader>

                {items.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                        <ShoppingBag className="h-16 w-16 text-muted mb-4" />
                        <h3 className="font-semibold text-lg mb-2">Your bag is empty</h3>
                        <p className="text-muted-foreground text-sm mb-6">
                            Looks like you haven&apos;t added anything yet.
                        </p>
                        <Button onClick={closeCart} variant="luxury" asChild>
                            <Link href="/products">Continue Shopping</Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Cart items */}
                        <div className="flex-1 overflow-y-auto py-2">
                            <AnimatePresence mode="popLayout">
                                {items.map((item) => (
                                    <CartItemRow key={item.id} item={item} />
                                ))}
                            </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div className="border-t pt-4 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span className="font-semibold text-lg">
                                    {formatCurrency(subtotal)}
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Shipping and taxes calculated at checkout
                            </p>
                            <div className="space-y-2">
                                <Link href="/checkout">
                                    <Button
                                        variant="luxury"
                                        size="lg"
                                        className="w-full"
                                        onClick={closeCart}
                                    >
                                        Checkout
                                    </Button>
                                </Link>
                                <Link href="/cart">
                                    <Button
                                        variant="outline"
                                        size="lg"
                                        className="w-full"
                                        onClick={closeCart}
                                    >
                                        View Bag
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
