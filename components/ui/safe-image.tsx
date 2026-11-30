"use client"

import Image from "next/image"
import * as React from "react"
import { cn } from "@/lib/utils"

interface SafeImageProps {
    src?: string
    alt: string
    width?: number
    height?: number
    fill?: boolean
    sizes?: string
    className?: string
    fallbackSrc?: string
    onError?: () => void
    priority?: boolean
    loading?: "lazy" | "eager"
}

export function SafeImage({
    src,
    alt,
    width,
    height,
    fill,
    sizes,
    className,
    fallbackSrc = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
    onError,
    priority = false,
    loading = "lazy",
    ...props
}: SafeImageProps) {
    const [imgSrc, setImgSrc] = React.useState(src && src.trim() !== '' ? src : fallbackSrc)
    const [hasError, setHasError] = React.useState(false)

    React.useEffect(() => {
        if (src && src.trim() !== '') {
            setImgSrc(src)
        } else {
            setImgSrc(fallbackSrc)
        }
        setHasError(false)
    }, [src, fallbackSrc])

    const handleError = () => {
        if (!hasError) {
            setHasError(true)
            setImgSrc(fallbackSrc)
            onError?.()
        }
    }

    // Validate URL against trusted domains
    const isValidUrl = React.useMemo(() => {
        if (!imgSrc || typeof imgSrc !== 'string' || imgSrc.trim() === '') {
            return false;
        }

        try {
            // Allow local URLs (starting with /)
            if (imgSrc.startsWith('/')) {
                return true
            }
            
            const url = new URL(imgSrc)
            const supabaseHost = (() => {
                try {
                    return process.env.NEXT_PUBLIC_SUPABASE_URL
                        ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
                        : null
                } catch {
                    return null
                }
            })()

            const trustedDomains = [
                'images.unsplash.com',
                'plus.unsplash.com',
                'picsum.photos',
                'via.placeholder.com',
                'cdn.shopify.com',
                'amazonaws.com',
                'cloudfront.net',
                'supabase.co',
                ...(supabaseHost ? [supabaseHost] : []),
                'localhost' // Allow localhost for development
            ]
            
            return trustedDomains.some(domain => 
                url.hostname === domain || url.hostname.endsWith(`.${domain}`)
            )
        } catch (error) {
            // If URL parsing fails but it starts with /, it's probably a local path
            return imgSrc && imgSrc.startsWith('/')
        }
    }, [imgSrc])

    const finalSrc = React.useMemo(() => {
        if (!isValidUrl || !imgSrc) {
            return fallbackSrc
        }
        return imgSrc
    }, [imgSrc, isValidUrl, fallbackSrc])

    // Common image props for performance optimization
    const commonProps = {
        src: finalSrc,
        alt: alt,
        onError: handleError,
        // Add loading strategy - priority for above-the-fold images
        priority: priority,
        loading: priority ? undefined : loading,
        // Add quality setting for better file size control
        quality: 85,
        // Disable blur placeholder to reduce processing
        placeholder: "empty" as const,
        ...props
    }

    if (fill) {
        return (
            <Image
                {...commonProps}
                fill
                sizes={sizes}
                className={cn("object-cover", className)}
            />
        )
    }

    return (
        <Image
            {...commonProps}
            width={width || 400}
            height={height || 300}
            sizes={sizes}
            className={cn("object-cover", className)}
        />
    )
}