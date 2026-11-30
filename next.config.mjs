/** @type {import('next').NextConfig} */

const nextConfig = {
    output: "standalone",
    
    async redirects() {
        return [
            {
                source: '/product',
                destination: '/products',
                permanent: true,
            },
            {
                source: '/shop',
                destination: '/products?category=shop',
                permanent: true,
            },
        ]
    },
    
    images: {
        // Disable Vercel Image Optimization to avoid free tier limits
        // Images will be served directly without transformation
        unoptimized: true,
        
        remotePatterns: [
            {
                protocol: "https",
                hostname: "images.unsplash.com",
            },
            {
                protocol: "https",
                hostname: "plus.unsplash.com",
            },
            {
                protocol: "https",
                hostname: "www.bing.com",
            },
            {
                protocol: "https",
                hostname: "th.bing.com",
            },
            {
                protocol: "https",
                hostname: "*.bing.com",
            },
            {
                protocol: "https",
                hostname: "cdn.shopify.com",
            },
            {
                protocol: "https",
                hostname: "*.amazonaws.com",
            },
            {
                protocol: "https",
                hostname: "*.cloudfront.net",
            },
            {
                protocol: "https",
                hostname: "picsum.photos",
            },
            {
                protocol: "https",
                hostname: "via.placeholder.com",
            },
            // Supabase Storage (supports any environment/project)
            {
                protocol: "https",
                hostname: "*.supabase.co",
            },
            // Allow localhost for development
            {
                protocol: "http",
                hostname: "localhost",
            },
            {
                protocol: "https",
                hostname: "localhost",
            },
        ],
        // Security settings for SVG handling
        dangerouslyAllowSVG: true,
        contentDispositionType: 'attachment',
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    },
};

export default nextConfig;



