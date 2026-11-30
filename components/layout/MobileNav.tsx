"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight } from "lucide-react";


interface MobileNavProps {
    isOpen: boolean;
    onClose: () => void;
}

type NavLink = { name: string; href: string };

type PublicCategory = {
    id: string;
    name: string;
    slug: string;
};

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
    const navSections = useMemo(
        () =>
            [
                {
                    title: "Browse",
                    links: [
                        { name: "Shop", href: "/products?category=shop" },
                        { name: "All Products", href: "/products" },
                        { name: "New Arrivals", href: "/products?filter=new" },
                        { name: "Dresses", href: "/products?category=dress" },
                        { name: "Jumpsuits", href: "/products?category=jumpsuit" },
                        { name: "Bottoms", href: "/products?category=bottoms" },
                        { name: "Wedding", href: "/products?category=wedding-dresses" },
                    ],
                },
                {
                    title: "Account",
                    links: [
                        { name: "My Account", href: "/account" },
                        { name: "My Orders", href: "/account/orders" },
                        { name: "Wishlist", href: "/account/wishlist" },
                    ],
                },
                {
                    title: "Help",
                    links: [
                        { name: "About All American Boutique", href: "/about" },
                        { name: "Shipping", href: "/shipping" },
                        { name: "Returns", href: "/returns" },
                        { name: "Privacy Policy", href: "/privacy" },
                    ],
                },
            ] as const,
        []
    );

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 z-50"
                    />

                    {/* Menu panel */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "tween", duration: 0.3 }}
                        className="fixed left-0 top-0 bottom-0 w-full max-w-sm bg-background z-50 overflow-y-auto"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b">
                            <Link
                                href="/"
                                onClick={onClose}
                                className="font-serif text-2xl tracking-[0.2em] font-semibold"
                            >
                                All American Boutique
                            </Link>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-accent rounded-full"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Navigation sections */}
                        <div className="p-4 space-y-6">
                            {navSections.map((section) => (
                                <div key={section.title}>
                                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                                        {section.title}
                                    </h3>
                                    <ul className="space-y-1">
                                        {section.links.map((link) => (
                                            <li key={link.name}>
                                                <Link
                                                    href={link.href}
                                                    onClick={onClose}
                                                    className="flex items-center justify-between py-3 text-foreground hover:text-muted-foreground transition-colors"
                                                >
                                                    {link.name}
                                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t mt-4">
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <a href="mailto:hello@klass.com" className="hover:text-foreground">
                                    hello@klass.com
                                </a>
                                <span>|</span>
                                <a href="tel:+1234567890" className="hover:text-foreground">
                                    (123) 456-7890
                                </a>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
