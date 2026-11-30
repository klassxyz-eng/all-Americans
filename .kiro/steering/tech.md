# Technology Stack

## Framework & Runtime
- **Next.js 14.2.5** - React framework with App Router
- **React 18.3.1** - UI library
- **TypeScript 5.5.4** - Type safety and development experience
- **Node.js** - Runtime environment

## Styling & UI
- **Tailwind CSS 3.4.7** - Utility-first CSS framework
- **Radix UI** - Headless UI components for accessibility
- **Framer Motion 11.3.8** - Animation library
- **Lucide React** - Icon library
- **Custom Design System** - Luxury-themed components with custom color palette

## Database & Backend
- **Supabase** - PostgreSQL database with real-time features
- **Supabase SSR** - Server-side rendering support
- **Database Types** - Auto-generated TypeScript types from Supabase schema

## State Management
- **Zustand 4.5.4** - Lightweight state management
- **React Hook Form 7.52.2** - Form handling with validation
- **Zod 3.23.8** - Schema validation

## Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

## Common Commands

### Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Key Scripts
- Development server runs on default Next.js port (3000)
- Build output goes to `.next` directory
- Static assets served from `public` directory

## Environment Setup
- Requires `.env.local` for Supabase configuration
- Uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Supports both client-side and server-side Supabase clients