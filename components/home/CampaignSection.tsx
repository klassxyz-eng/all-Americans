"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface CampaignSectionProps {
    title: string;
    subtitle: string;
    description?: string;
    mediaUrl?: string;
    mediaType?: "image" | "video";
    imageUrl?: string;
    link: string;
    ctaText?: string;
    imagePosition?: "left" | "right";
    theme?: "light" | "dark";
}

export function CampaignSection({
    title,
    subtitle,
    description,
    mediaUrl,
    mediaType,
    imageUrl,
    link,
    ctaText = "Explore Collection",
    imagePosition = "left",
    theme = "light",
}: CampaignSectionProps) {
    const isImageLeft = imagePosition === "left";
    const isDark = theme === "dark";
    const resolvedMediaUrl = mediaUrl || imageUrl || "";
    const resolvedMediaType = mediaType || "image";

    return (
        <section
            className={`py-16 lg:py-0 ${isDark ? "bg-luxury-charcoal text-white" : "bg-luxury-cream"
                }`}
        >
            <div className="container mx-auto px-4 lg:px-0">
                <div
                    className={`grid lg:grid-cols-2 gap-8 lg:gap-0 items-center ${isImageLeft ? "" : "lg:flex-row-reverse"
                        }`}
                >
                    {/* Image */}
                    <motion.div
                        initial={{ opacity: 0, x: isImageLeft ? -50 : 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className={`relative aspect-[4/5] lg:aspect-auto lg:h-[80vh] ${isImageLeft ? "lg:order-1" : "lg:order-2"
                            }`}
                    >
                        {resolvedMediaType === "video" ? (
                            <video
                                src={resolvedMediaUrl}
                                className="h-full w-full object-cover"
                                autoPlay
                                muted
                                loop
                                playsInline
                            />
                        ) : (
                            <Image
                                src={resolvedMediaUrl}
                                alt={title}
                                fill
                                className="object-cover"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                            />
                        )}
                    </motion.div>

                    {/* Content */}
                    <motion.div
                        initial={{ opacity: 0, x: isImageLeft ? 50 : -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className={`lg:px-16 xl:px-24 text-center lg:text-left ${isImageLeft ? "lg:order-2" : "lg:order-1"
                            }`}
                    >
                        <p
                            className={`text-sm uppercase tracking-[0.3em] mb-4 ${isDark ? "text-white/70" : "text-muted-foreground"
                                }`}
                        >
                            {subtitle}
                        </p>
                        <h2 className="font-serif text-3xl lg:text-5xl xl:text-6xl font-semibold mb-6 leading-tight">
                            {title}
                        </h2>
                        {description && (
                            <p
                                className={`mb-8 max-w-lg mx-auto lg:mx-0 ${isDark ? "text-white/80" : "text-muted-foreground"
                                    }`}
                            >
                                {description}
                            </p>
                        )}
                        <Button
                            asChild
                            variant={isDark ? "luxury-outline" : "luxury"}
                            size="lg"
                            className={
                                isDark
                                    ? "border-white text-white hover:bg-white hover:text-luxury-charcoal"
                                    : ""
                            }
                        >
                            <Link href={link}>{ctaText}</Link>
                        </Button>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
