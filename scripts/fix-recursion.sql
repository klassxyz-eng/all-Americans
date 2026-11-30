
-- EMERGENCY RLS FIX for infinite recursion on user_profiles
DROP POLICY IF EXISTS "Admins can view all" ON user_profiles;
