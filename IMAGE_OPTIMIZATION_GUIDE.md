# Image Optimization Guide - KLASS E-commerce

## Current Configuration

### Status: Vercel Image Optimization Disabled ✓

We've disabled Vercel's Image Optimization to avoid exceeding the free tier limits (5K transformations/month). Images are now served directly without server-side transformation.

## What Changed

### 1. Next.js Configuration (`next.config.mjs`)
- Added `unoptimized: true` to the images configuration
- Images are now served directly from their source without Vercel processing
- All remote patterns remain configured for security

### 2. SafeImage Component Enhanced (`components/ui/safe-image.tsx`)
- Added `quality: 85` for better file size control
- Added `priority` prop for above-the-fold images
- Added `loading` prop with lazy loading by default
- Removed blur placeholders to reduce processing
- Cleaned up console logs for production

## Performance Best Practices

### For Developers

#### 1. Image Upload Guidelines
When uploading product images through the admin panel:

- **Recommended dimensions:**
  - Product cards: 800x1000px (4:5 ratio)
  - Product detail: 1200x1500px (4:5 ratio)
  - Banners: 1920x600px (16:5 ratio)
  - Thumbnails: 400x500px (4:5 ratio)

- **File format:**
  - Use JPEG for photos (better compression)
  - Use PNG only for images requiring transparency
  - Use WebP when possible (best compression + quality)

- **File size:**
  - Product images: < 200KB
  - Banners: < 300KB
  - Thumbnails: < 50KB

#### 2. Image Optimization Tools

Before uploading, compress images using:

**Online Tools (Free):**
- TinyPNG (https://tinypng.com/) - Best for PNG/JPEG
- Squoosh (https://squoosh.app/) - Google's image optimizer
- ImageOptim (https://imageoptim.com/) - Mac app

**Batch Processing:**
```bash
# Using ImageMagick (install first)
magick convert input.jpg -quality 85 -resize 800x1000 output.jpg

# Using sharp-cli (npm package)
npx sharp-cli -i input.jpg -o output.jpg --resize 800 1000 --quality 85
```

#### 3. Code Usage

**For above-the-fold images (hero, first products):**
```tsx
<SafeImage
  src="/uploads/product.jpg"
  alt="Product name"
  width={800}
  height={1000}
  priority={true}  // Load immediately
/>
```

**For below-the-fold images (most products):**
```tsx
<SafeImage
  src="/uploads/product.jpg"
  alt="Product name"
  width={800}
  height={1000}
  loading="lazy"  // Default - lazy load
/>
```

## Migration Path to CDN (Future)

When ready to scale, migrate to a CDN for automatic optimization:

### Option A: Supabase Storage (Recommended)
- Already integrated in your project
- 1GB free storage
- Built-in CDN
- Easy migration from `/public/uploads`

**Migration steps:**
1. Upload existing images to Supabase Storage bucket
2. Update image URLs in database
3. Update `next.config.mjs` remote patterns
4. No code changes needed in components

### Option B: Cloudinary
- 25GB storage + 25GB bandwidth free
- Automatic format conversion (WebP, AVIF)
- On-the-fly transformations
- URL-based image manipulation

**Example URL transformation:**
```
https://res.cloudinary.com/[cloud]/image/upload/w_800,h_1000,c_fill,q_85/product.jpg
```

### Option C: ImageKit
- 20GB bandwidth/month free
- Real-time image optimization
- CDN delivery
- Dashboard for image management

## Monitoring & Maintenance

### Check Image Performance

1. **Lighthouse Audit:**
```bash
npm run build
npm run start
# Then run Lighthouse in Chrome DevTools
```

2. **Check Image Sizes:**
```bash
# List all images larger than 200KB
find public/uploads -type f -size +200k -exec ls -lh {} \;
```

3. **Vercel Analytics:**
- Monitor page load times in Vercel dashboard
- Check bandwidth usage
- Track Core Web Vitals

### Monthly Checklist

- [ ] Review new product images for size optimization
- [ ] Check Vercel bandwidth usage
- [ ] Run Lighthouse audit on key pages
- [ ] Clean up unused images from `/public/uploads`
- [ ] Consider CDN migration if traffic increases

## Troubleshooting

### Images Not Loading

1. **Check file path:**
   - Ensure images are in `/public/uploads/`
   - Verify filename matches database entry
   - Check for special characters in filename

2. **Check remote patterns:**
   - External images must match `next.config.mjs` patterns
   - Add new domains to `remotePatterns` if needed

3. **Check browser console:**
   - Look for 404 errors
   - Check for CORS issues with external images

### Slow Image Loading

1. **Optimize image file size** (see guidelines above)
2. **Use appropriate dimensions** (don't serve 4000px images for 400px display)
3. **Enable browser caching** (already configured in Next.js)
4. **Consider CDN migration** for better global delivery

## Cost Comparison

### Current Setup (Free)
- ✓ No Vercel Image Optimization costs
- ✓ Unlimited image serving
- ✗ Manual image optimization required
- ✗ Larger file sizes = more bandwidth

### With CDN (Free Tier)
- ✓ Automatic optimization
- ✓ Better performance
- ✓ Global CDN delivery
- ✓ Format conversion (WebP, AVIF)
- ✗ Setup time required
- ✗ Migration effort

## Support

For questions or issues:
1. Check this guide first
2. Review Next.js Image documentation: https://nextjs.org/docs/app/api-reference/components/image
3. Check Vercel limits: https://vercel.com/docs/limits/overview

---

**Last Updated:** February 16, 2026
**Configuration Version:** 1.0
**Next Review:** When traffic increases or CDN migration is needed
