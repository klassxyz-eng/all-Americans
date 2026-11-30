# KLASS - Luxury Fashion E-commerce Platform

A modern, production-ready e-commerce platform built for luxury fashion targeting contemporary women. Built with Next.js 14, TypeScript, and Supabase.

## 🌟 Features

### Customer Features
- **Product Catalog** - Browse luxury fashion with advanced filtering
- **Shopping Cart & Wishlist** - Seamless shopping experience
- **User Accounts** - Profile management and order history
- **Responsive Design** - Optimized for all devices
- **Hero Carousel** - Dynamic homepage banners

### Admin Features
- **Product Management** - Full CRUD operations with variants and images
- **Category Management** - Organize products by collections
- **Banner Management** - Control homepage hero carousel
- **Order Management** - Track and manage customer orders
- **Image Upload** - Supabase Storage integration for scalable media

## 🚀 Tech Stack

- **Framework**: Next.js 14.2.5 with App Router
- **Language**: TypeScript 5.5.4
- **Styling**: Tailwind CSS 3.4.7
- **UI Components**: Radix UI + Custom Design System
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage (Cloud CDN)
- **State Management**: Zustand 4.5.4
- **Authentication**: Supabase Auth
- **Deployment**: Vercel-ready

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/klass-ecommerce.git
   cd klass-ecommerce
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

4. **Set up the database**
   - Run the SQL scripts in your Supabase dashboard:
     - `database-setup.sql` - Creates tables and initial data
     - `setup-storage-policies.sql` - Sets up storage permissions

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 🏗️ Project Structure

```
├── app/                    # Next.js App Router
│   ├── admin/             # Admin dashboard
│   ├── api/               # API routes
│   └── (public)/          # Public pages
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   ├── admin/            # Admin components
│   └── layout/           # Layout components
├── lib/                  # Utilities and config
│   ├── supabase/         # Database clients
│   └── types.ts          # Type definitions
└── store/                # Zustand stores
```

## 🎨 Brand Identity

**KLASS** targets modern women seeking luxury fashion with:
- **Elegant, contemporary design**
- **Premium positioning**
- **Key collections**: Spring Collection, Red Label, Evening Collection
- **Value proposition**: Free shipping on orders over $200

## 🔧 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Key Features Implemented
- ✅ **Production-ready image upload** with Supabase Storage
- ✅ **Hero banner management** with admin interface
- ✅ **Product catalog** with variants and categories
- ✅ **Shopping cart** with persistent state
- ✅ **Admin dashboard** with full CRUD operations
- ✅ **Responsive design** with mobile optimization

## 🚀 Deployment

This project is optimized for deployment on Vercel:

1. **Connect your GitHub repository** to Vercel
2. **Add environment variables** in Vercel dashboard
3. **Deploy** - Vercel will automatically build and deploy

## 📝 License

This project is private and proprietary.

## 🤝 Contributing

This is a private project. Contact the owner for contribution guidelines.

---

Built with ❤️ for modern luxury fashion