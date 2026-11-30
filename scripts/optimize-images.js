/**
 * Image Optimization Script for KLASS E-commerce
 * 
 * This script helps identify large images that should be optimized
 * Run: node scripts/optimize-images.js
 */

const fs = require('fs');
const path = require('path');

const UPLOADS_DIR = path.join(__dirname, '../public/uploads');
const MAX_SIZE_KB = 200; // Maximum recommended size in KB
const MAX_SIZE_BYTES = MAX_SIZE_KB * 1024;

function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function analyzeImages() {
    console.log('🔍 Analyzing images in /public/uploads...\n');

    if (!fs.existsSync(UPLOADS_DIR)) {
        console.log('❌ Uploads directory not found:', UPLOADS_DIR);
        return;
    }

    const files = fs.readdirSync(UPLOADS_DIR);
    const imageFiles = files.filter(file => 
        /\.(jpg|jpeg|png|webp|gif)$/i.test(file)
    );

    if (imageFiles.length === 0) {
        console.log('✓ No images found in uploads directory');
        return;
    }

    let totalSize = 0;
    let largeImages = [];
    let imageStats = {
        total: 0,
        optimized: 0,
        needsOptimization: 0,
        totalSizeBytes: 0
    };

    imageFiles.forEach(file => {
        const filePath = path.join(UPLOADS_DIR, file);
        const stats = fs.statSync(filePath);
        const sizeBytes = stats.size;
        
        totalSize += sizeBytes;
        imageStats.total++;
        imageStats.totalSizeBytes += sizeBytes;

        if (sizeBytes > MAX_SIZE_BYTES) {
            largeImages.push({
                name: file,
                size: sizeBytes,
                sizeFormatted: formatBytes(sizeBytes)
            });
            imageStats.needsOptimization++;
        } else {
            imageStats.optimized++;
        }
    });

    // Display summary
    console.log('📊 Summary:');
    console.log('─────────────────────────────────────');
    console.log(`Total images: ${imageStats.total}`);
    console.log(`✓ Optimized (< ${MAX_SIZE_KB}KB): ${imageStats.optimized}`);
    console.log(`⚠ Need optimization (> ${MAX_SIZE_KB}KB): ${imageStats.needsOptimization}`);
    console.log(`Total size: ${formatBytes(imageStats.totalSizeBytes)}`);
    console.log('');

    // Display large images
    if (largeImages.length > 0) {
        console.log('⚠️  Images that need optimization:');
        console.log('─────────────────────────────────────');
        largeImages
            .sort((a, b) => b.size - a.size)
            .forEach((img, index) => {
                console.log(`${index + 1}. ${img.name} - ${img.sizeFormatted}`);
            });
        console.log('');
        console.log('💡 Recommendations:');
        console.log('   1. Use TinyPNG: https://tinypng.com/');
        console.log('   2. Use Squoosh: https://squoosh.app/');
        console.log('   3. Target size: < 200KB for products, < 300KB for banners');
        console.log('');
    } else {
        console.log('✅ All images are optimized!');
        console.log('');
    }

    // Estimate bandwidth savings
    if (largeImages.length > 0) {
        const potentialSavings = largeImages.reduce((sum, img) => {
            return sum + (img.size - MAX_SIZE_BYTES);
        }, 0);
        
        console.log('💰 Potential Savings:');
        console.log('─────────────────────────────────────');
        console.log(`If optimized to ${MAX_SIZE_KB}KB each:`);
        console.log(`Savings per page load: ${formatBytes(potentialSavings)}`);
        console.log(`Savings per 1000 views: ${formatBytes(potentialSavings * 1000)}`);
        console.log('');
    }
}

// Run the analysis
try {
    analyzeImages();
} catch (error) {
    console.error('❌ Error analyzing images:', error.message);
    process.exit(1);
}
