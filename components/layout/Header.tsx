"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    User,
    Heart,
    ShoppingBag,
    Menu,
    X,
    ChevronDown,
    Sun,
    Moon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { MobileNav } from "./MobileNav";
import SearchBar from "./SearchBar";
import { siteConfig } from "@/lib/site-config";


const navLinks = [
    { name: "Shop", href: "/products?category=shop" },
    { name: "Shoes", href: "/products?category=shoes" },
    { name: "Dresses", href: "/products?category=dress" },
    { name: "Tops", href: "/products?category=tops" },
    { name: "Bottoms", href: "/products?category=bottoms" },
    { name: "Jumpsuits", href: "/products?category=jumpsuit" },
    { name: "Wedding", href: "/products?category=wedding-dresses" },
    { name: "Bags", href: "/products?category=bags" },
    { name: "Accessories", href: "/products?category=accessories" },
    { name: "Sale", href: "/products?filter=sale" },
];

export function Header() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const { items, openCart, getItemCount } = useCartStore();
    const { getItemCount: getWishlistCount } = useWishlistStore();

    const cartItemCount = getItemCount();
    const wishlistItemCount = getWishlistCount();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <>
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
                    ? "bg-background/95 backdrop-blur-md shadow-sm"
                    : "bg-background"
                    }`}
            >
                {/* Top banner - concise on mobile, full on tablet/desktop */}
                <div className="bg-luxury-charcoal text-white text-center px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs tracking-wider sm:tracking-widest whitespace-nowrap overflow-hidden text-ellipsis">
                    <span className="sm:hidden">FREETOWN DELIVERY &amp; PICKUP</span>
                    <span className="hidden sm:inline md:hidden">
                        FREETOWN DELIVERY &amp; IN-STORE PICKUP
                    </span>
                    <span className="hidden md:inline">
                        ALL AMERICAN BOUTIQUE • FREETOWN DELIVERY &amp; IN-STORE PICKUP AVAILABLE
                    </span>
                </div>

                <nav className="container mx-auto px-4">
                    <div className="flex items-center justify-between h-14 lg:h-16">
                        {/* Mobile menu button */}
                        <button
                            onClick={() => setIsMobileMenuOpen(true)}
                            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center -ml-2"
                            aria-label="Open menu"
                        >
                            <Menu className="h-6 w-6" />
                        </button>

                        {/* Logo - PNG only (transparent background) from public/ */}
                        <Link
                            href="/"
                            className="flex items-center"
                        >
                            <img
                                src={siteConfig.logoPath}
                                alt={siteConfig.logoAlt}
                                className="h-11 lg:h-16 w-auto object-contain drop-shadow-md"
                                decoding="async"
                            />
                        </Link>

                        {/* Desktop navigation */}
                        <div className="hidden lg:flex items-center gap-4 xl:gap-5">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="text-xs xl:text-sm tracking-wider uppercase whitespace-nowrap hover:text-muted-foreground transition-colors relative group"
                                >
                                    {link.name}
                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-foreground transition-all duration-300 group-hover:w-full" />
                                </Link>
                            ))}
                        </div>

                        {/* Search bar - Desktop */}
                        <div className="hidden xl:block flex-1 max-w-xs mx-4">
                            <SearchBar />
                        </div>

                        {/* Right side icons */}
                        <div className="flex items-center gap-1 lg:gap-4">
                            {/* Theme toggle */}
                            <button
                                id="theme-toggle"
                                type="button"
                                className="p-2 hover:bg-accent rounded-full transition-colors"
                                aria-label="Toggle theme"
                                aria-pressed="false"
                            >
                                <span className="theme-icon--sun">
                                    <Sun className="h-5 w-5" />
                                </span>
                                <span className="theme-icon--moon">
                                    <Moon className="h-5 w-5" />
                                </span>
                            </button>

                            {/* Search */}
                            <button
                                onClick={() => setIsSearchOpen(!isSearchOpen)}
                                className="p-2 hover:bg-accent rounded-full transition-colors xl:hidden"
                                aria-label="Search"
                            >
                                <Search className="h-5 w-5" />
                            </button>

                            {/* Account */}
                            <Link
                                href="/account"
                                className="p-2 hover:bg-accent rounded-full transition-colors hidden sm:flex"
                                aria-label="Account"
                            >
                                <User className="h-5 w-5" />
                            </Link>

                            {/* Wishlist */}
                            <Link
                                href="/account/wishlist"
                                className="p-2 hover:bg-accent rounded-full transition-colors relative hidden sm:flex"
                                aria-label="Wishlist"
                            >
                                <Heart className="h-5 w-5" />
                                {wishlistItemCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-luxury-charcoal text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                                        {wishlistItemCount}
                                    </span>
                                )}
                            </Link>

                            {/* Cart */}
                            <button
                                onClick={openCart}
                                className="p-2 hover:bg-accent rounded-full transition-colors relative"
                                aria-label="Shopping cart"
                            >
                                <ShoppingBag className="h-5 w-5" />
                                {cartItemCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-luxury-charcoal text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                                        {cartItemCount}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </nav>

                {/* Search bar */}
                <AnimatePresence>
                    {isSearchOpen && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t overflow-hidden lg:hidden"
                        >
                            <div className="container mx-auto px-4 py-4">
                                <SearchBar />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* Spacer for fixed header */}
            <div className="h-[calc(2rem+3.5rem)] lg:h-[calc(2rem+4.5rem)]" />

            {/* Mobile navigation */}
            <MobileNav
                isOpen={isMobileMenuOpen}
                onClose={() => setIsMobileMenuOpen(false)}
            />

            {/* Cart drawer */}
            <CartDrawer />
        </>
    );
}
