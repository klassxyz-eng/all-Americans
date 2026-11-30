const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function checkBannerImages() {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    
    const { data: banners, error } = await supabase
        .from('hero_banners')
        .select('id, title, image_url')
        .limit(10);
        
    if (error) {
        console.log('Error:', error.message);
    } else {
        console.log('Banner Images in Database:');
        banners.forEach(banner => {
            console.log(`- ${banner.title}: ${banner.image_url}`);
        });
    }
}

checkBannerImages();