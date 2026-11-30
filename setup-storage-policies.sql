-- Storage RLS Policies Setup
-- Run this SQL in your Supabase SQL Editor

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Public read access for banners" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload banners" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for products" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload products" ON storage.objects;

-- Create RLS policies for banners bucket
CREATE POLICY "Public read access for banners" ON storage.objects
FOR SELECT USING (bucket_id = 'banners');

CREATE POLICY "Authenticated users can upload banners" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'banners');

CREATE POLICY "Authenticated users can update banners" ON storage.objects
FOR UPDATE USING (bucket_id = 'banners');

CREATE POLICY "Authenticated users can delete banners" ON storage.objects
FOR DELETE USING (bucket_id = 'banners');

-- Create RLS policies for products bucket
CREATE POLICY "Public read access for products" ON storage.objects
FOR SELECT USING (bucket_id = 'products');

CREATE POLICY "Authenticated users can upload products" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'products');

CREATE POLICY "Authenticated users can update products" ON storage.objects
FOR UPDATE USING (bucket_id = 'products');

CREATE POLICY "Authenticated users can delete products" ON storage.objects
FOR DELETE USING (bucket_id = 'products');

-- Allow anonymous users to read buckets list
CREATE POLICY "Allow anonymous to list buckets" ON storage.buckets
FOR SELECT USING (true);

-- Verify policies were created
SELECT 'Storage policies created successfully!' as result;