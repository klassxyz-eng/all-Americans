-- FedEx Shipping Integration Migration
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
