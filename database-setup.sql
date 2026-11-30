-- Hero Banners Table Creation
-- Run this SQL in your Supabase SQL Editor

CREATE TABLE hero_banners (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255) NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    cta_text VARCHAR(100) NOT NULL,
    cta_link VARCHAR(500) NOT NULL,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_hero_banners_updated_at 
    BEFORE UPDATE ON hero_banners 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default banners (optional - you can skip this if you want to start fresh)
INSERT INTO hero_banners (title, subtitle, description, image_url, cta_text, cta_link, display_order, is_active) VALUES
('Spring Collection', 'Elegance Redefined', 'Discover our latest spring collection featuring elegant designs for the modern woman', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=80', 'Shop Now', '/products?category=spring-collection', 1, true),
('New Arrivals', 'Discover the Latest', 'Fresh styles just landed. Be the first to explore our newest additions', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=80', 'Explore', '/products?filter=new', 2, true),
('Red Label', 'Premium Collection', 'Our most exclusive designs crafted with finest materials and attention to detail', 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&q=80', 'View Collection', '/products?category=red-label', 3, true);

-- Enable Row Level Security (RLS)
ALTER TABLE hero_banners ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users (admin access)
CREATE POLICY "Enable all operations for authenticated users" ON hero_banners
    FOR ALL USING (auth.role() = 'authenticated');

-- Create policy for public read access
CREATE POLICY "Enable read access for all users" ON hero_banners
    FOR SELECT USING (is_active = true);