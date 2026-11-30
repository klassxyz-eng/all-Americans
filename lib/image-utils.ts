/**
 * Validates if a URL is a valid image URL for the All American Boutique platform
 */
export function isValidImageUrl(url: string): { valid: boolean; error?: string } {
    if (!url || typeof url !== 'string') {
        return { valid: false, error: 'URL is required' }
    }

    // Check if it's a valid URL
    try {
        new URL(url)
    } catch {
        return { valid: false, error: 'Invalid URL format' }
    }

    // Must be HTTPS for security
    if (!url.startsWith('https://')) {
        return { valid: false, error: 'URL must start with https://' }
    }

    // Check for common image extensions
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
    const hasImageExtension = imageExtensions.some(ext => 
        url.toLowerCase().includes(ext)
    )

    // Trusted domains that don't require file extensions
    const trustedDomains = [
        'images.unsplash.com',
        'plus.unsplash.com',
        'picsum.photos',
        'via.placeholder.com',
        'cdn.shopify.com',
        'amazonaws.com',
        'cloudfront.net'
    ]

    try {
        const urlObj = new URL(url)
        const isTrustedDomain = trustedDomains.some(domain => 
            urlObj.hostname === domain || urlObj.hostname.endsWith(`.${domain}`)
        )

        if (!hasImageExtension && !isTrustedDomain) {
            return { 
                valid: false, 
                error: 'URL should end with an image extension (.jpg, .png, etc.) or be from a trusted image service' 
            }
        }
    } catch {
        return { valid: false, error: 'Invalid URL' }
    }

    return { valid: true }
}

/**
 * Gets a fallback image URL for the All American Boutique platform
 */
export function getFallbackImageUrl(): string {
    return "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80"
}

/**
 * Suggests better image URLs for common problematic patterns
 */
export function suggestBetterImageUrl(url: string): string | null {
    if (!url) return null

    // Convert Bing image search URLs to direct image URLs
    if (url.includes('bing.com/images/search')) {
        const match = url.match(/mediaurl=([^&]+)/)
        if (match) {
            try {
                return decodeURIComponent(match[1])
            } catch {
                return null
            }
        }
    }

    // Convert Google image search URLs
    if (url.includes('google.com') && url.includes('imgurl=')) {
        const match = url.match(/imgurl=([^&]+)/)
        if (match) {
            try {
                return decodeURIComponent(match[1])
            } catch {
                return null
            }
        }
    }

    return null
}