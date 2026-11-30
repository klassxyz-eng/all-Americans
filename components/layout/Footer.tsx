"use client";

import * as React from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

const footerLinks = {
    shop: [
        { name: "Shop All", href: "/products?category=shop" },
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
    help: [
        { name: "Shipping Policy", href: "/shipping" },
        { name: "Returns Policy", href: "/returns" },
    ],
    about: [
        { name: "Our Story", href: "/about" },
    ],
};

const socialLinks = [
    {
        name: "TikTok",
        imageSrc: "/icons/tiktok.png",
        href: "https://www.tiktok.com/@klass_804?_t=ZP-8y3UPJQfw8F&_r=1",
    },
    {
        name: "Instagram",
        imageSrc: "/icons/instagram.png",
        href: "https://www.instagram.com/klass_804?igsh=aDR3NXg4dTFqbWFt&utm_source=qr",
    },
    {
        name: "Facebook",
        imageSrc: "/icons/facebook.png",
        href: "https://www.facebook.com/share/1Bs4AaHAct/?mibextid=wwXIfr",
    },
];

export function Footer() {
    const [email, setEmail] = React.useState("");
    const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMsg, setErrorMsg] = React.useState("");

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.trim()) return;

        setStatus("loading");
        setErrorMsg("");

        try {
            const res = await fetch("/api/newsletter", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim() }),
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setStatus("error");
                setErrorMsg(data.error || "Something went wrong.");
                return;
            }

            setStatus("success");
            setEmail("");
            // Also mark popup as dismissed since they subscribed
            localStorage.setItem("aab_popup_subscribed", "true");
        } catch {
            setStatus("error");
            setErrorMsg("Network error. Please try again.");
        }
    };

    return (
        <footer className="bg-luxury-charcoal text-white">
            {/* Newsletter section */}
            <div className="border-b border-white/10">
                <div className="container mx-auto px-4 py-12 lg:py-16">
                    <div className="max-w-xl mx-auto text-center">
                        <h3 className="font-serif text-2xl lg:text-3xl mb-3">
                            Join the All American Boutique Circle
                        </h3>
                        <p className="text-gray-400 mb-6">
                            Subscribe for exclusive access to new arrivals, special offers, and
                            style inspiration.
                        </p>
                        {status === "success" ? (
                            <p className="text-green-400 text-sm">
                                Welcome to the All American Boutique Circle! You&apos;ll hear from us soon.
                            </p>
                        ) : (
                            <>
                                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                                    <Input
                                        type="email"
                                        required
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="bg-white/10 border-white/20 text-white placeholder:text-gray-400 flex-1"
                                    />
                                    <Button
                                        type="submit"
                                        disabled={status === "loading"}
                                        variant="luxury-outline"
                                        className="border-white text-white hover:bg-white hover:text-luxury-charcoal"
                                    >
                                        {status === "loading" ? "Subscribing..." : "Subscribe"}
                                    </Button>
                                </form>
                                {status === "error" && errorMsg && (
                                    <p className="text-red-400 text-xs mt-2">{errorMsg}</p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Main footer content */}
            <div className="container mx-auto px-4 py-10 lg:py-12">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 items-start">
                    {/* Brand column */}
                    <div className="col-span-2 md:col-span-4 lg:col-span-1 flex flex-col items-center">
                        <Link
                            href="/"
                            className="flex items-center justify-center"
                        >
                            <img
                                src={siteConfig.logoPath}
                                alt={siteConfig.logoAlt}
                                className="h-40 w-auto object-contain"
                                decoding="async"
                            />
                        </Link>
                        {/* Social links */}
                        <div className="flex items-center justify-center gap-4 mt-6">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white/90 transition-all duration-300 hover:border-white hover:text-white hover:shadow-[0_0_18px_rgba(255,255,255,0.35)] overflow-hidden"
                                    aria-label={social.name}
                                >
                                    <span className="absolute inset-0 rounded-full bg-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                    <img
                                        src={social.imageSrc}
                                        alt={social.name}
                                        className={`relative ${
                                            social.name === "TikTok"
                                                ? "h-full w-full object-cover scale-[2]"
                                                : social.name === "Instagram"
                                                ? "h-full w-full object-contain scale-[2]"
                                                : "h-7 w-7 object-contain"
                                        }`}
                                        loading="lazy"
                                    />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Shop links */}
                    <div>
                        <h4 className="font-semibold text-sm uppercase tracking-wider mb-4">
                            Shop
                        </h4>
                        <ul className="space-y-3">
                            {footerLinks.shop.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-gray-400 hover:text-white transition-colors"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Help links */}
                    <div>
                        <h4 className="font-semibold text-sm uppercase tracking-wider mb-4">
                            Help
                        </h4>
                        <ul className="space-y-3">
                            {footerLinks.help.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-gray-400 hover:text-white transition-colors"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* About links */}
                    <div>
                        <h4 className="font-semibold text-sm uppercase tracking-wider mb-4">
                            About
                        </h4>
                        <ul className="space-y-3">
                            {footerLinks.about.map((link) => (
                                <li key={link.name}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-gray-400 hover:text-white transition-colors"
                                    >
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="font-semibold text-sm uppercase tracking-wider mb-4">
                            Contact
                        </h4>
                        <ul className="space-y-3 text-sm text-gray-400">
                            <li className="flex items-start gap-2">
                                <Mail className="h-4 w-4 mt-0.5" />
                                <a
                                    href="mailto:info@allamericanboutique.com"
                                    className="hover:text-white transition-colors"
                                >
                                    info@allamericanboutique.com
                                </a>
                            </li>
                            <li>
                                <a
                                    href="tel:+23280494633"
                                    className="hover:text-white transition-colors"
                                >
                                    +232 80 494 633
                                </a>
                            </li>
                            <li>
                                <div className="mt-3 space-y-1.5">
                                    <p className="text-white/90 font-medium text-xs uppercase tracking-wider">
                                        Our Locations
                                    </p>
                                    <p>1. Goderich, Freetown</p>
                                    <p>2. Hill Cot, Freetown</p>
                                    <p className="text-xs text-gray-500">Sierra Leone</p>
                                </div>
                            </li>
                            <li>
                                <p className="mt-2">Mon - Sat: 9am - 8pm</p>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-white/10">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-gray-400">
                            © {new Date().getFullYear()} All American Boutique. All rights reserved.
                        </p>
                        <div className="flex items-center gap-6 text-sm text-gray-400">
                            <Link
                                href="/privacy"
                                className="hover:text-white transition-colors"
                            >
                                Privacy Policy
                            </Link>
                            <Link href="/terms" className="hover:text-white transition-colors">
                                Terms of Service
                            </Link>
                        </div>
                        {/* Payment methods */}
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                            <span>Payments via Monime:</span>
                            <span className="px-2 py-0.5 rounded bg-white/10 text-white">Orange Money</span>
                            <span className="px-2 py-0.5 rounded bg-white/10 text-white">Afrimoney</span>
                            <span className="px-2 py-0.5 rounded bg-white/10 text-white">Cards</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
