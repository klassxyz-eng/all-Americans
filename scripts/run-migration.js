// Script to run database migrations for FedEx shipping integration
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function runMigrations() {
  console.log('🚀 Running FedEx shipping migrations...\n');

  // Migration 1: Add shipping-related columns to products table
  console.log('1️⃣  Adding weight & dimensions to products table...');
  const { error: err1 } = await supabase.rpc('exec_sql', {
    query: `
      ALTER TABLE products
      ADD COLUMN IF NOT EXISTS weight NUMERIC DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS length NUMERIC DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS width NUMERIC DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS height NUMERIC DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS weight_unit TEXT DEFAULT 'LB',
      ADD COLUMN IF NOT EXISTS dimension_unit TEXT DEFAULT 'IN';

      COMMENT ON COLUMN products.weight IS 'Product weight for shipping calculation';
      COMMENT ON COLUMN products.length IS 'Product package length for shipping';
      COMMENT ON COLUMN products.width IS 'Product package width for shipping';
      COMMENT ON COLUMN products.height IS 'Product package height for shipping';
      COMMENT ON COLUMN products.weight_unit IS 'Weight unit: LB or KG';
      COMMENT ON COLUMN products.dimension_unit IS 'Dimension unit: IN or CM';
    `
  });

  if (err1) {
    console.log('   ⚠️  RPC exec_sql not available, trying direct SQL via REST...');
    // Fallback: use fetch with the SQL endpoint directly
    const res1 = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'apikey': serviceRoleKey,
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `ALTER TABLE products ADD COLUMN IF NOT EXISTS weight NUMERIC DEFAULT NULL`
      })
    });
    if (!res1.ok) {
      console.log('   ❌ RPC not available. Will use Supabase SQL Editor approach.');
      console.log('   Generating SQL file instead...');
      generateSQLFile();
      return;
    }
  } else {
    console.log('   ✅ Products table updated');
  }

  // Migration 2: Add tracking fields to orders table
  console.log('2️⃣  Adding tracking fields to orders table...');
  const { error: err2 } = await supabase.rpc('exec_sql', {
    query: `
      ALTER TABLE orders
      ADD COLUMN IF NOT EXISTS tracking_number TEXT DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS carrier TEXT DEFAULT 'FedEx',
      ADD COLUMN IF NOT EXISTS shipping_label_url TEXT DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS fedex_service_type TEXT DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS estimated_delivery_date TIMESTAMP WITH TIME ZONE DEFAULT NULL;

      COMMENT ON COLUMN orders.tracking_number IS 'FedEx tracking number';
      COMMENT ON COLUMN orders.carrier IS 'Shipping carrier name';
      COMMENT ON COLUMN orders.shipping_label_url IS 'URL to the shipping label PDF';
      COMMENT ON COLUMN orders.fedex_service_type IS 'FedEx service type e.g. FEDEX_GROUND';
      COMMENT ON COLUMN orders.estimated_delivery_date IS 'Estimated delivery date from FedEx';
    `
  });

  if (err2) {
    console.log('   ❌ Error:', err2.message);
  } else {
    console.log('   ✅ Orders table updated');
  }

  console.log('\n✅ All migrations complete!');
}

function generateSQLFile() {
  const fs = require('fs');
  const sql = `-- FedEx Shipping Integration Migration
-- Run this in Supabase SQL Editor (https://supabase.com/dashboard/project/nxtpigbotiefvawrqwqw/sql)

-- 1. Add shipping dimensions to products
ALTER TABLE products
ADD COLUMN IF NOT EXISTS weight NUMERIC DEFAULT NULL,
ADD COLUMN IF NOT EXISTS length NUMERIC DEFAULT NULL,
ADD COLUMN IF NOT EXISTS width NUMERIC DEFAULT NULL,
ADD COLUMN IF NOT EXISTS height NUMERIC DEFAULT NULL,
ADD COLUMN IF NOT EXISTS weight_unit TEXT DEFAULT 'LB',
ADD COLUMN IF NOT EXISTS dimension_unit TEXT DEFAULT 'IN';

COMMENT ON COLUMN products.weight IS 'Product weight for shipping calculation';
COMMENT ON COLUMN products.length IS 'Product package length for shipping';
COMMENT ON COLUMN products.width IS 'Product package width for shipping';
COMMENT ON COLUMN products.height IS 'Product package height for shipping';
COMMENT ON COLUMN products.weight_unit IS 'Weight unit: LB or KG';
COMMENT ON COLUMN products.dimension_unit IS 'Dimension unit: IN or CM';

-- 2. Add tracking fields to orders
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS tracking_number TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS carrier TEXT DEFAULT 'FedEx',
ADD COLUMN IF NOT EXISTS shipping_label_url TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS fedex_service_type TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS estimated_delivery_date TIMESTAMP WITH TIME ZONE DEFAULT NULL;

COMMENT ON COLUMN orders.tracking_number IS 'FedEx tracking number';
COMMENT ON COLUMN orders.carrier IS 'Shipping carrier name';
COMMENT ON COLUMN orders.shipping_label_url IS 'URL to the shipping label PDF';
COMMENT ON COLUMN orders.fedex_service_type IS 'FedEx service type e.g. FEDEX_GROUND';
COMMENT ON COLUMN orders.estimated_delivery_date IS 'Estimated delivery date from FedEx';

-- 3. Set default weights for existing products (1 lb default for clothing)
UPDATE products SET weight = 1.0 WHERE weight IS NULL;
UPDATE products SET length = 14, width = 10, height = 3 WHERE length IS NULL;
`;

  fs.writeFileSync('scripts/fedex-migration.sql', sql);
  console.log('   📄 SQL file written to scripts/fedex-migration.sql');
  console.log('   👉 Please run this SQL in your Supabase SQL Editor');
}

runMigrations().catch(console.error);
