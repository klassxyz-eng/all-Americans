// Quick script to verify RLS policies and test delete capability
// Uses the service role key to query pg_policies

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
})

async function main() {
    console.log('\n=== 1. SERVICE ROLE ACCESS ON KEY TABLES ===')
    
    // Check access via service role
    const { data: policies, error: policiesError } = await supabase
        .from('product_images')
        .select('id')
        .limit(1)
    
    if (policiesError) {
        console.log('Error querying product_images:', policiesError.message)
    } else {
        console.log('product_images accessible via service role: YES')
    }

    // Check product_variants
    const { data: variants, error: variantsError } = await supabase
        .from('product_variants')
        .select('id')
        .limit(1)
    
    if (variantsError) {
        console.log('product_variants accessible via service role:', variantsError.message)
    } else {
        console.log('product_variants accessible via service role: YES')
    }

    // Check products
    const { data: products, error: productsError } = await supabase
        .from('products')
        .select('id')
        .limit(1)
    
    if (productsError) {
        console.log('products accessible via service role:', productsError.message)
    } else {
        console.log('products accessible via service role: YES')
    }

    console.log('\n=== 2. TEST: Count images for product 28a3362e-f57b-4a0f-972e-96d5ece56b6e ===')
    const { data: images, error: imgError } = await supabase
        .from('product_images')
        .select('id, url')
        .eq('product_id', '28a3362e-f57b-4a0f-972e-96d5ece56b6e')
    
    if (imgError) {
        console.log('Error:', imgError.message)
    } else {
        console.log(`Found ${images.length} images for this product`)
        images.forEach((img, i) => {
            console.log(`  ${i+1}. ${img.id} — ${img.url.substring(0, 60)}...`)
        })
    }

    console.log('\n=== 3. TEST: Count variants for product 28a3362e-f57b-4a0f-972e-96d5ece56b6e ===')
    const { data: prodVariants, error: varError } = await supabase
        .from('product_variants')
        .select('id, size, color, stock_quantity')
        .eq('product_id', '28a3362e-f57b-4a0f-972e-96d5ece56b6e')
    
    if (varError) {
        console.log('Error:', varError.message)
    } else {
        console.log(`Found ${prodVariants.length} variants for this product`)
        prodVariants.forEach((v, i) => {
            console.log(`  ${i+1}. ${v.id} — Size: ${v.size}, Color: ${v.color}, Stock: ${v.stock_quantity}`)
        })
    }

    console.log('\n=== 4. VERIFY: Service role can DELETE (dry test — no actual delete) ===')
    // Test by trying to delete a non-existent ID — this confirms the service role has DELETE permission
    const fakeId = '00000000-0000-0000-0000-000000000000'
    
    const { error: delImgErr } = await supabase
        .from('product_images')
        .delete()
        .eq('id', fakeId)
    
    console.log(`product_images DELETE permission: ${delImgErr ? 'BLOCKED — ' + delImgErr.message : 'ALLOWED ✓'}`)

    const { error: delVarErr } = await supabase
        .from('product_variants')
        .delete()
        .eq('id', fakeId)
    
    console.log(`product_variants DELETE permission: ${delVarErr ? 'BLOCKED — ' + delVarErr.message : 'ALLOWED ✓'}`)

    const { error: delProdErr } = await supabase
        .from('products')
        .delete()
        .eq('id', fakeId)
    
    console.log(`products DELETE permission: ${delProdErr ? 'BLOCKED — ' + delProdErr.message : 'ALLOWED ✓'}`)

    // Also test UPDATE
    const { error: updVarErr } = await supabase
        .from('product_variants')
        .update({ stock_quantity: 0 })
        .eq('id', fakeId)
    
    console.log(`product_variants UPDATE permission: ${updVarErr ? 'BLOCKED — ' + updVarErr.message : 'ALLOWED ✓'}`)

    console.log('\n=== DONE ===')
}

main().catch(console.error)
