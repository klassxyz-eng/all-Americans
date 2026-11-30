"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Category } from "@/lib/types";

interface CategoryGridProps {
    categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
    return (
        <section className="py-16 lg:py-24">
            <div className="container mx-auto px-4">
                {/* Section header */}
                <div className="text-center mb-12">
                    <h2 className="font-serif text-3xl lg:text-4xl font-semibold mb-4">
                        Shop by Category
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Explore our curated collections designed for the modern woman
                    </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6">
                    {categories.map((category, index) => (
                        <motion.div
                            key={category.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className={index === 0 ? "col-span-2 md:col-span-1" : ""}
                        >
                            <Link
                                href={`/products?category=${category.slug}`}
                                className="group block relative aspect-[3/4] overflow-hidden bg-muted"
                            >
                                {/* Image */}
                                {category.imageUrl && (
                                    <Image
                                        src={category.imageUrl}
                                        alt={category.name}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                                        sizes="(max-width: 768px) 50vw, 33vw"
                                    />
                                )}

                                {/* Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

                                {/* Content */}
                                <div className="absolute inset-0 flex flex-col items-center justify-end p-6 text-white">
                                    <h3 className="font-serif text-xl lg:text-2xl font-semibold mb-1">
                                        {category.name}
                                    </h3>
                                    <div className="mt-4 overflow-hidden">
                                        <span className="inline-block text-sm uppercase tracking-widest transform translate-y-8 group-hover:translate-y-0 transition-transform duration-300">
                                            Shop Now
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
