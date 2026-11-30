"use client"

import { useState, useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"

const fashionImages = [
    "/klassshop.jpg",
    "/klass.jpg",
]

const IMAGE_INTERVAL_MS = 6000

interface AuthImageCarouselProps {
    standalone?: boolean
}

export function AuthImageCarousel({ standalone = true }: AuthImageCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!mounted) return

        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % fashionImages.length)
        }, IMAGE_INTERVAL_MS)

        return () => clearInterval(timer)
    }, [mounted])

    const content = (
        <>
            {mounted ? (
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1, ease: "easeInOut" }}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                            backgroundImage: `url(${fashionImages[currentIndex]})`,
                        }}
                    />
                </AnimatePresence>
            ) : (
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url(${fashionImages[0]})`,
                    }}
                />
            )}
            {standalone && (
                <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-transparent" />
            )}
        </>
    )

    if (!standalone) {
        return content
    }

    return (
        <div className="hidden lg:block w-1/2 relative overflow-hidden">
            {content}
        </div>
    )
}
