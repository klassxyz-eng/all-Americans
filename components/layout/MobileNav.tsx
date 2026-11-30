"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Phone, MapPin } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

interface MobileNavProps {
    isOpen: boolean;
    onClose: () => void;
}

export function MobileNav({ isOpen, onClose }: MobileNavProps) {
    const navSections = useMemo(
        () =>
            [
                {
                    title: "Browse",
                    links: [
                        { name: "Shop", href: "/products?category=shop" },
                        { name: "New Arrivals", href: "/products?filter=new" },
                        { name: "Shoes", href: "/products?category=shoes" },
                        { name: "Dresses", href: "/products?category=dress" },
                        { name: "Tops", href: "/products?category=tops" },
                        { name: "Bottoms", href: "/products?category=bottoms" },
                        { name: "Jumpsuits", href: "/products?category=jumpsuit" },
                        { name: "Wedding", href: "/products?category=wedding-dresses" },
                        { name: "Bags", href: "/products?category=bags" },
                        { name: "Accessories", href: "/products?category=accessories" },
                        { name: "Sale", href: "/products?filter=sale" },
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
                        { name: "About Us", href: "/about" },
                        { name: "Delivery & Pickup", href: "/shipping" },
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
                        className="fixed left-0 top-0 bottom-0 w-[85vw] max-w-sm bg-background z-50 overflow-y-auto flex flex-col"
                    >
                        {/* Header - compact logo instead of long wrapped text */}
                        <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
                            <Link
                                href="/"
                                onClick={onClose}
                                className="flex items-center"
                                aria-label={siteConfig.name}
                            >
                                <img
                                    src={siteConfig.logoPath}
                                    alt={siteConfig.logoAlt}
                                    className="h-10 w-auto object-contain"
                                />
                            </Link>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-accent rounded-full"
                                aria-label="Close menu"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Navigation sections */}
                        <div className="p-4 space-y-6 flex-1">
                            {navSections.map((section) => (
                                <div key={section.title}>
                                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                                        {section.title}
                                    </h3>
                                    <ul className="space-y-0.5">
                                        {section.links.map((link) => (
                                            <li key={link.name}>
                                                <Link
                                                    href={link.href}
                                                    onClick={onClose}
                                                    className="flex items-center justify-between py-2.5 text-sm sm:text-base text-foreground hover:text-muted-foreground transition-colors"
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

                        {/* Footer - clean mobile contact info */}
                        <div className="p-4 border-t bg-muted/30 shrink-0 space-y-2 text-xs text-muted-foreground">
                            <a
                                href="tel:+23280494633"
                                className="flex items-center gap-2 hover:text-foreground font-medium"
                            >
                                <Phone className="h-3.5 w-3.5 shrink-0" />
                                +232 80 494 633
                            </a>
                            <div className="flex items-center gap-2">
                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                                <span>Goderich &amp; Hill Cot, Freetown</span>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
