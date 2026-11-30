# 🚀 Complete Setup Instructions - Social Auth & Guest Checkout

## Overview
This guide will walk you through setting up Google/GitHub social authentication and guest checkout functionality for your KLASS e-commerce platform.

## ⚡ Quick Start Checklist

### 1. Database Setup (Required)
```bash
# Run the OAuth setup SQL script in Supabase SQL Editor
# This ensures your database supports OAuth users and guest orders
```
📁 **File**: `oauth-setup.sql` - Run this in your Supabase Dashboard → SQL Editor

### 2. OAuth Provider Setup (Required)

#### Google OAuth:
1. **Google Cloud Console**: https://console.cloud.google.com/
2. **Create Project**: "KLASS Fashion Auth"
3. **OAuth Consent Screen**: Configure app details
4. **Create Credentials**: OAuth 2.0 Client ID (Web application)
5. **Redirect URI**: `https://YOUR_SUPABASE_REF.supabase.co/auth/v1/callback`
6. **Copy**: Client ID and Client Secret

#### GitHub OAuth:
1. **GitHub Settings**: Settings → Developer settings → OAuth Apps
2. **New OAuth App**: Fill in app details
3. **Callback URL**: `https://YOUR_SUPABASE_REF.supabase.co/auth/v1/callback`
4. **Copy**: Client ID and Client Secret

### 3. Supabase Configuration (Required)
1. **Dashboard**: Go to Authentication → Providers
2. **Enable Google**: Add Client ID/Secret from step 2
3. **Enable GitHub**: Add Client ID/Secret from step 2
4. **URL Configuration**: Add redirect URLs:
   - `http://localhost:3000/auth/callback` (development)
   - `https://your-domain.com/auth/callback` (production)

### 4. Test the Implementation
```bash
# Start development server
npm run dev

# Test social login at http://localhost:3000/login
# Test guest checkout at http://localhost:3000/checkout
```

## 📋 Detailed Setup Steps

### Step 1: Run Database Setup Script

**Important**: This must be done first!

1. Open Supabase Dashboard
2. Go to SQL Editor
3. Copy and paste the entire contents of `oauth-setup.sql`
4. Click "Run"
5. Verify you see "OAuth setup completed successfully!" message

**What this script does**:
- Ensures `user_profiles` table has OAuth-required columns
- Sets up Row Level Security policies for OAuth users
- Enables guest checkout by allowing NULL `user_id` in orders
- Creates automatic profile creation for OAuth users

### Step 2: Google OAuth Setup (Detailed)

#### 2.1 Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a Project" → "New Project"
3. Project name: `KLASS Fashion Auth`
4. Click "Create"

#### 2.2 Configure OAuth Consent Screen
1. Navigate to "APIs & Services" → "OAuth consent screen"
2. Choose "External" user type → Click "Create"
3. Fill required fields:
   - **App name**: `KLASS Fashion`
   - **User support email**: Your email
   - **Developer contact**: Your email
4. Click "Save and Continue" through all steps

#### 2.3 Create OAuth Credentials
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client IDs"
3. Application type: "Web application"
4. Name: `KLASS Web Client`
5. **Authorized redirect URIs**: Add both:
   - `https://YOUR_SUPABASE_REF.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback` (for development)
6. Click "Create"
7. **IMPORTANT**: Copy and save the Client ID and Client Secret

### Step 3: GitHub OAuth Setup (Detailed)

#### 3.1 Create GitHub OAuth App
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Click "New OAuth App"
3. Fill in details:
   - **Application name**: `KLASS Fashion`
   - **Homepage URL**: `https://your-domain.com` (or `http://localhost:3000` for dev)
   - **Authorization callback URL**: `https://YOUR_SUPABASE_REF.supabase.co/auth/v1/callback`
4. Click "Register application"
5. **Copy the Client ID**
6. Click "Generate a new client secret"
7. **Copy the Client Secret** (you won't see it again!)

### Step 4: Configure Supabase Providers

#### 4.1 Enable OAuth Providers
1. Open Supabase Dashboard
2. Go to "Authentication" → "Providers"
3. **Google**:
   - Toggle "Enable" to ON
   - Paste Client ID from Step 2.3
   - Paste Client Secret from Step 2.3
   - Click "Save"
4. **GitHub**:
   - Toggle "Enable" to ON
   - Paste Client ID from Step 3.1
   - Paste Client Secret from Step 3.1
   - Click "Save"

#### 4.2 Configure Redirect URLs
1. In Supabase Dashboard, go to "Authentication" → "URL Configuration"
2. **Redirect URLs** - Add these:
   - `http://localhost:3000/auth/callback`
   - `https://your-production-domain.com/auth/callback`
3. Click "Save"

### Step 5: Environment Variables

Ensure your `.env.local` file has:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 🧪 Testing Your Setup

### Test 1: Social Login
1. Start dev server: `npm run dev`
2. Go to `http://localhost:3000/login`
3. Click "Sign in with Google" or "Sign in with GitHub"
4. Complete OAuth flow
5. **Verify**: User profile created in Supabase `user_profiles` table

### Test 2: Guest Checkout
1. **Without logging in**, add items to cart
2. Go to `http://localhost:3000/checkout`
3. **Verify**: Page loads without requiring login
4. **Verify**: Shows "Checkout as Guest" with login options
5. Complete checkout form
6. **Verify**: Order created in `orders` table with `user_id = NULL`

### Test 3: Authenticated Checkout
1. Login with social or email/password
2. Go to `http://localhost:3000/checkout`
3. **Verify**: Shows "Signed in as [email]"
4. **Verify**: Form pre-filled with user data
5. Complete checkout
6. **Verify**: Order created with `user_id` populated

## 🐛 Troubleshooting

### Issue: "OAuth redirect URI mismatch"
**Cause**: Redirect URIs don't match exactly
**Solution**: 
- Google: Check "Authorized redirect URIs" in Google Cloud Console
- GitHub: Check "Authorization callback URL" in GitHub OAuth App
- Must be: `https://YOUR_SUPABASE_REF.supabase.co/auth/v1/callback`

### Issue: "User profile not created"
**Cause**: Database trigger or RLS policies not set up
**Solution**: 
1. Re-run `oauth-setup.sql` script
2. Check Supabase logs for errors
3. Verify trigger exists: `SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';`

### Issue: "Guest checkout redirects to login"
**Cause**: Middleware still protecting checkout route
**Solution**: Verify `lib/supabase/middleware.ts` has `/checkout` removed from `protectedPaths`

### Issue: "Permission denied for table orders"
**Cause**: RLS policies not allowing guest order creation
**Solution**: Re-run the RLS policy section of `oauth-setup.sql`

## 📊 Verification Commands

Run these in Supabase SQL Editor to verify setup:

```sql
-- Check user_profiles structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'user_profiles';

-- Check RLS policies
SELECT tablename, policyname, cmd 
FROM pg_policies 
WHERE tablename IN ('user_profiles', 'orders');

-- Check OAuth trigger exists
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgname = 'on_auth_user_created';
```

## ✅ Success Indicators

You'll know everything is working when:
- ✅ Social login buttons appear on login/register pages
- ✅ Clicking social buttons redirects to OAuth providers
- ✅ OAuth login creates user profiles automatically
- ✅ Checkout page accessible without login
- ✅ Guest orders can be completed
- ✅ Authenticated users see pre-filled forms
- ✅ Orders appear in Supabase with correct user association

## 🚀 Production Deployment

Before going live:
1. **Update OAuth redirect URIs** to production domain
2. **Update Supabase redirect URLs** to production domain
3. **Test all flows** in production environment
4. **Monitor Supabase logs** for any authentication errors

## 📞 Support

If you encounter issues:
1. Check Supabase logs (Dashboard → Logs)
2. Verify OAuth provider settings
3. Test database policies with sample queries
4. Check browser console for JavaScript errors

Your KLASS platform now supports flexible authentication with both social login and guest checkout! 🎉