import { AboutContent } from "@/components/about/AboutContent";

/**
 * About page — rendered as a Server Component for SEO.
 * The static text content is visible to Google's crawler in the initial HTML.
 * Interactive elements (typing animations, dynamic images) are in the client-side AboutContent component.
 */
export default function AboutPage() {
    return (
        <>
            {/* Hidden SEO content — always visible to crawlers in the initial HTML */}
            <div className="sr-only" aria-hidden="true">
                <h1>About All American Boutique — Luxury Fashion for the Modern Woman</h1>
                <p>Where luxury meets lifestyle. All American Boutique is not just a fashion brand. It&apos;s a mindset.</p>
                <p>
                    At All American Boutique, we believe fashion is more than clothing; it&apos;s a statement of power,
                    confidence, and individuality. Curated for the modern, fashion-forward woman, our
                    boutique blends high-end style with a touch of playful edge, making every piece both
                    timeless and on trend.
                </p>
                <p>
                    From bold statement looks to refined wardrobe staples, All American Boutique is your destination for a
                    luxury shopping experience that celebrates sophistication, fun, and unapologetic
                    self-expression. Step into All American Boutique and discover fashion designed to move with you at
                    work, at play, and everywhere in between.
                </p>
                <p>
                    All American Boutique celebrates sophistication without limits, confidence without compromise, and
                    self expression without apology. You don&apos;t follow trends. You set them. Welcome to All American Boutique.
                </p>
            </div>

            {/* Interactive About page content (client component) */}
            <AboutContent />
        </>
    );
}
