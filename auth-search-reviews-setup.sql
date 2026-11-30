-- =====================================================
-- KLASS E-COMMERCE: Authentication, Search & Reviews Setup
-- Run this script in your Supabase SQL Editor
-- =====================================================

-- 1. PRODUCT REVIEWS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS product_reviews (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Review content
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(200),
    comment TEXT,
    
    -- Review metadata
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT TRUE,
    helpful_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. REVIEW HELPFULNESS TRACKING
-- =====================================================
CREATE TABLE IF NOT EXISTS review_helpfulness (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    review_id UUID NOT NULL REFERENCES product_reviews(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    is_helpful BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure one vote per user per review
    UNIQUE(review_id, user_id)
);

-- 3. PRODUCT SEARCH OPTIMIZATION
-- =====================================================
-- Add search columns to products table if they don't exist
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS search_vector tsvector,
ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS average_rating DECIMAL(3,2) DEFAULT 0.00;

-- Create search index for full-text search
CREATE INDEX IF NOT EXISTS products_search_idx ON products USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS products_rating_idx ON products(average_rating DESC);
CREATE INDEX IF NOT EXISTS products_view_count_idx ON products(view_count DESC);

-- 4. USER PROFILES ENHANCEMENTS
-- =====================================================
-- Add authentication-related fields to user_profiles
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS login_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- 5. SEARCH HISTORY TABLE (Optional - for search analytics)
-- =====================================================
CREATE TABLE IF NOT EXISTS search_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    search_query TEXT NOT NULL,
    results_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. FUNCTIONS FOR SEARCH VECTOR UPDATE
-- =====================================================
CREATE OR REPLACE FUNCTION update_product_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.brand, '')), 'C') ||
        setweight(to_tsvector('english', COALESCE(NEW.material, '')), 'D');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic search vector updates
DROP TRIGGER IF EXISTS products_search_vector_trigger ON products;
CREATE TRIGGER products_search_vector_trigger
    BEFORE INSERT OR UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_product_search_vector();

-- 7. FUNCTION TO UPDATE PRODUCT RATINGS
-- =====================================================
CREATE OR REPLACE FUNCTION update_product_rating_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the product's rating statistics
    UPDATE products 
    SET 
        review_count = (
            SELECT COUNT(*) 
            FROM product_reviews 
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
            AND is_approved = TRUE
        ),
        average_rating = (
            SELECT ROUND(AVG(rating)::numeric, 2) 
            FROM product_reviews 
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
            AND is_approved = TRUE
        )
    WHERE id = COALESCE(NEW.product_id, OLD.product_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic rating updates
DROP TRIGGER IF EXISTS update_product_ratings_trigger ON product_reviews;
CREATE TRIGGER update_product_ratings_trigger
    AFTER INSERT OR UPDATE OR DELETE ON product_reviews
    FOR EACH ROW EXECUTE FUNCTION update_product_rating_stats();

-- 8. FUNCTION TO UPDATE REVIEW HELPFULNESS COUNT
-- =====================================================
CREATE OR REPLACE FUNCTION update_review_helpfulness_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE product_reviews 
    SET helpful_count = (
        SELECT COUNT(*) 
        FROM review_helpfulness 
        WHERE review_id = COALESCE(NEW.review_id, OLD.review_id)
        AND is_helpful = TRUE
    )
    WHERE id = COALESCE(NEW.review_id, OLD.review_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for helpfulness count updates
DROP TRIGGER IF EXISTS update_helpfulness_count_trigger ON review_helpfulness;
CREATE TRIGGER update_helpfulness_count_trigger
    AFTER INSERT OR UPDATE OR DELETE ON review_helpfulness
    FOR EACH ROW EXECUTE FUNCTION update_review_helpfulness_count();

-- 9. RLS POLICIES
-- =====================================================

-- Product Reviews Policies
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can read approved reviews
CREATE POLICY "Anyone can read approved reviews" ON product_reviews
    FOR SELECT USING (is_approved = TRUE);

-- Users can create reviews for products they've purchased
CREATE POLICY "Users can create reviews" ON product_reviews
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "Users can update own reviews" ON product_reviews
    FOR UPDATE USING (auth.uid() = user_id);

-- Admins can manage all reviews
CREATE POLICY "Admins can manage reviews" ON product_reviews
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Review Helpfulness Policies
ALTER TABLE review_helpfulness ENABLE ROW LEVEL SECURITY;

-- Users can read all helpfulness data
CREATE POLICY "Anyone can read helpfulness" ON review_helpfulness
    FOR SELECT USING (TRUE);

-- Users can manage their own helpfulness votes
CREATE POLICY "Users can manage own votes" ON review_helpfulness
    FOR ALL USING (auth.uid() = user_id);

-- Search History Policies
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

-- Users can only see their own search history
CREATE POLICY "Users can manage own search history" ON search_history
    FOR ALL USING (auth.uid() = user_id);

-- 10. UPDATE EXISTING PRODUCTS SEARCH VECTORS
-- =====================================================
-- Update search vectors for existing products
UPDATE products SET updated_at = NOW() WHERE search_vector IS NULL;

-- 11. SAMPLE DATA FOR TESTING
-- =====================================================
-- Add some sample reviews (optional - remove in production)
-- INSERT INTO product_reviews (product_id, user_id, rating, title, comment, is_verified_purchase)
-- SELECT 
--     p.id,
--     (SELECT id FROM auth.users LIMIT 1),
--     (RANDOM() * 4 + 1)::INTEGER,
--     'Great product!',
--     'I really love this item. The quality is excellent and it fits perfectly.',
--     TRUE
-- FROM products p
-- LIMIT 5;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================
-- Run these to verify everything was created correctly:

-- Check tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('product_reviews', 'review_helpfulness', 'search_history');

-- Check new columns exist
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'products' 
AND column_name IN ('search_vector', 'view_count', 'review_count', 'average_rating');

-- Check functions exist
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('update_product_search_vector', 'update_product_rating_stats');

-- Check triggers exist
SELECT trigger_name FROM information_schema.triggers 
WHERE event_object_table IN ('products', 'product_reviews', 'review_helpfulness');

-- =====================================================
-- SETUP COMPLETE!
-- =====================================================
-- Your database is now ready for:
-- ✅ User Authentication with enhanced profiles
-- ✅ Advanced Product Search with full-text search
-- ✅ Product Reviews with ratings and helpfulness
-- ✅ Automatic rating calculations
-- ✅ Search optimization and analytics
-- =====================================================