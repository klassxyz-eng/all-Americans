"use client";

import { TypingText } from "@/components/about/TypingText";
import { useAboutImages } from "@/components/about/AboutImages";

/**
 * Client-side interactive content for the About page.
 * This wraps all the interactive elements (typing text, dynamic images)
 * while the page itself remains a server component for SEO.
 */
export function AboutContent() {
    const { getImage } = useAboutImages();

    return (
        <div className="relative overflow-hidden bg-[#f6f2ee] text-luxury-charcoal">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_#cfe0ea,_#f6f2ee_55%,_#efe7f1)]" />
            <div className="pointer-events-none absolute inset-0 opacity-20 mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]" />

            <div className="relative container mx-auto px-4 py-4 lg:py-6">
                <div className="text-center mb-8">
                    <span className="text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[0.35em] font-serif font-bold text-luxury-charcoal">
                        About
                    </span>
                </div>
                
                <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="space-y-10">
                        <div className="flex items-center justify-start">
                            <p className="text-3xl font-serif font-semibold tracking-[0.18em] text-luxury-charcoal sm:text-4xl">
                                All American Boutique
                            </p>
                        </div>

                        <div className="relative">
                            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[0.98]">
                                <TypingText
                                    text="Where luxury meets lifestyle."
                                    speed={190}
                                    className="block"
                                />
                            </h1>
                            <div className="mt-6 flex flex-wrap items-center gap-4">
                                <span className="inline-flex h-16 w-36 items-center justify-center overflow-hidden rounded-full bg-neutral-100">
                                    <img
                                        src={getImage("hero_pill_1").url}
                                        alt={getImage("hero_pill_1").alt}
                                        className="h-full w-full object-cover"
                                    />
                                </span>
                                <span className="inline-flex h-16 w-40 items-center justify-center overflow-hidden rounded-full bg-neutral-100">
                                    <img
                                        src={getImage("hero_pill_2").url}
                                        alt={getImage("hero_pill_2").alt}
                                        className="h-full w-full object-cover"
                                    />
                                </span>
                                <span className="inline-flex h-16 w-36 items-center justify-center overflow-hidden rounded-full bg-neutral-100">
                                    <img
                                        src={getImage("hero_pill_3").url}
                                        alt={getImage("hero_pill_3").alt}
                                        className="h-full w-full object-cover"
                                    />
                                </span>
                            </div>

                            <div className="relative sm:absolute sm:-left-6 sm:top-16 mt-8 sm:mt-0">
                                <div className="flex items-start gap-3 rounded-2xl border border-white/30 bg-white/15 p-4 shadow-lg backdrop-blur-md max-w-xs">
                                    <div className="h-16 w-16 overflow-hidden rounded-2xl bg-neutral-200/40 flex-shrink-0">
                                        <img
                                            src={getImage("card_street_style").url}
                                            alt={getImage("card_street_style").alt}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <TypingText
                                        text="All American Boutique is not just a fashion brand. It's a mindset."
                                        delay={700}
                                        speed={150}
                                        className="text-sm font-semibold leading-snug text-neutral-900"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="relative mt-6 flex items-center justify-center">
                            <div className="relative h-[260px] w-[260px] sm:h-[320px] sm:w-[320px] lg:h-[380px] lg:w-[380px]">
                                <div className="absolute inset-0 rounded-full border border-black/10 bg-white/40" />
                                <div className="absolute -left-10 top-14 h-[170px] w-[170px] overflow-hidden rounded-full border border-black/10 bg-neutral-100 sm:-left-14 sm:h-[210px] sm:w-[210px]">
                                    <img
                                        src={getImage("circle_portrait").url}
                                        alt={getImage("circle_portrait").alt}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <div className="absolute -right-8 top-24 h-[180px] w-[180px] overflow-hidden rounded-full border border-black/10 bg-neutral-100 sm:-right-12 sm:h-[220px] sm:w-[220px]">
                                    <img
                                        src={getImage("circle_statement").url}
                                        alt={getImage("circle_statement").alt}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <div className="absolute left-1/2 top-1/2 h-[200px] w-[200px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border border-black/10 bg-neutral-100 sm:h-[250px] sm:w-[250px]">
                                    <img
                                        src={getImage("circle_centerpiece").url}
                                        alt={getImage("circle_centerpiece").alt}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <div className="absolute -left-6 top-6 font-serif text-4xl sm:text-5xl lg:text-6xl">
                                    Unique
                                </div>
                                <div className="absolute right-4 bottom-8 font-serif text-4xl sm:text-5xl lg:text-6xl text-transparent" style={{ WebkitTextStroke: "1px rgba(18, 18, 18, 0.7)" }}>
                                    Fashion
                                </div>
                            </div>
                        </div>

                        <div className="max-w-xl space-y-6 text-base leading-relaxed text-neutral-700">
                            <p className="text-lg font-semibold text-neutral-900">
                                <span className="inline-block rounded-2xl border border-white/70 bg-white/55 px-5 py-3 shadow-md backdrop-blur-xl">
                                    <TypingText text="All American Boutique is not just a fashion brand." delay={500} speed={140} />
                                    <span className="block">
                                        <TypingText text="It's a mindset." delay={1200} speed={140} />
                                    </span>
                                </span>
                            </p>
                            <p>
                                All American Boutique. Where luxury meets lifestyle.
                            </p>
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
                        </div>

                        <div className="flex items-center gap-6">
                            <div className="h-16 w-16 overflow-hidden rounded-full border border-white/70 bg-white/60">
                                <img
                                    src={getImage("small_circle_global").url}
                                    alt={getImage("small_circle_global").alt}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-foreground">Worldwide confidence</p>
                                <p className="text-xs text-neutral-700">Luxury that travels with you.</p>
                            </div>
                        </div>

                        <div className="w-full overflow-hidden rounded-[999px] bg-neutral-100">
                            <img
                                src={getImage("banner_modern").url}
                                alt={getImage("banner_modern").alt}
                                className="h-56 w-full object-cover sm:h-64 lg:h-72"
                            />
                        </div>
                    </div>

                    <div className="relative space-y-10">
                        <div className="flex justify-end">
                            <div className="relative h-64 w-64 overflow-hidden rounded-[999px] bg-neutral-100 sm:h-72 sm:w-72">
                                <img
                                    src={getImage("signature_look").url}
                                    alt={getImage("signature_look").alt}
                                    className="h-full w-full object-cover"
                                />
                                <span className="absolute -bottom-4 left-6 rounded-full bg-white/80 px-4 py-1 text-xs uppercase tracking-[0.25em] text-muted-foreground">
                                    All American Boutique
                                </span>
                            </div>
                        </div>

                        <div className="rounded-3xl bg-white/70 p-6 text-sm leading-relaxed text-neutral-700 shadow-sm backdrop-blur">
                            <TypingText
                                text="This is fashion that works as hard as you do. From boardrooms to late nights. From quiet confidence to unforgettable entrances."
                                delay={600}
                                speed={120}
                            />
                        </div>

                        <div className="flex items-center justify-between gap-6">
                            <div className="h-24 w-40 overflow-hidden rounded-[32px] bg-neutral-100">
                                <img
                                    src={getImage("evening_statement").url}
                                    alt={getImage("evening_statement").alt}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="h-24 w-40 overflow-hidden rounded-[32px] bg-neutral-100">
                                <img
                                    src={getImage("texture_focus").url}
                                    alt={getImage("texture_focus").alt}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>

                        <div className="space-y-6 text-base leading-relaxed text-neutral-700">
                            <div className="relative bg-gradient-to-br from-luxury-gold/20 via-white/90 to-luxury-gold/10 p-8 rounded-3xl border-2 border-luxury-gold/40 shadow-xl backdrop-blur-sm">
                                <div className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-luxury-gold/60 blur-sm"></div>
                                <div className="absolute -bottom-3 -right-3 h-6 w-6 rounded-full bg-luxury-gold/60 blur-sm"></div>
                                <p className="text-2xl sm:text-3xl font-bold leading-relaxed text-neutral-900 text-center font-serif">
                                    All American Boutique celebrates sophistication without limits, confidence without compromise, and
                                    self expression without apology.
                                </p>
                            </div>
                            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-sm space-y-4">
                                <p className="text-xl font-bold text-neutral-900">
                                    <TypingText text="You don't follow trends. You set them." delay={400} speed={140} />
                                </p>
                                <h3 className="text-4xl font-serif text-neutral-900 font-bold">Welcome to All American Boutique.</h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <style jsx>{`
                @media (prefers-reduced-motion: reduce) {
                    span {
                        animation: none !important;
                    }
                }
            `}</style>
        </div>
    );
}
