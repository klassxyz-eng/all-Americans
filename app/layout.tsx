import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/toaster";
import { EmailPopup } from "@/components/newsletter/EmailPopup";
import { OrganizationJsonLd, WebsiteJsonLd } from "@/components/seo/JsonLd";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

const playfair = Playfair_Display({
    subsets: ["latin"],
    variable: "--font-playfair",
    display: "swap",
});

export const metadata: Metadata = {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
    title: {
        default: "All American Boutique | Luxury Fashion in Sierra Leone",
        template: "%s | All American Boutique",
    },
    description:
        "Discover elegant, contemporary fashion at All American Boutique in Sierra Leone. Shop our curated collection of dresses, jumpsuits, evening wear, and more.",
    keywords: [
        "luxury fashion",
        "women's clothing",
        "designer dresses",
        "contemporary fashion",
        "All American Boutique",
        "Sierra Leone boutique",
        "Freetown fashion",
        "evening wear",
        "jumpsuits",
        "women's fashion",
    ],
    openGraph: {
        title: "All American Boutique | Luxury Fashion in Sierra Leone",
        description:
            "Discover elegant, contemporary fashion at All American Boutique. Shop our curated collection of dresses, jumpsuits, evening wear, and more.",
        type: "website",
        locale: "en_SL",
        siteName: "All American Boutique",
        images: [
            {
                url: "/logo.png",
                width: 1200,
                height: 630,
                alt: "All American Boutique — Luxury Fashion",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "All American Boutique | Luxury Fashion in Sierra Leone",
        description:
            "Discover elegant, contemporary fashion at All American Boutique. Shop dresses, jumpsuits, evening wear, and more.",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    verification: {
        // TODO: Add your Google Search Console verification code here
        // 1. Go to https://search.google.com/search-console/
        // 2. Add property for www.klassboutique.com
        // 3. Choose "HTML tag" method and paste the code below
        // google: "YOUR_GOOGLE_VERIFICATION_CODE",
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={`${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
            <body className="font-sans antialiased min-h-screen flex flex-col" suppressHydrationWarning>
                <script src="/theme.js" />
                <OrganizationJsonLd />
                <WebsiteJsonLd />
                <Header />
                <main className="flex-1">{children}</main>
                <Footer />
                <EmailPopup />
                <Toaster />
            </body>
        </html>
    );
}
