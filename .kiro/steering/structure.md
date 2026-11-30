# Project Structure

## Next.js App Router Structure
The project uses Next.js 14 App Router with file-based routing in the `app` directory.

### Core Directories

#### `/app` - Application Routes
- **Pages**: Each folder represents a route (e.g., `/products`, `/admin`)
- **API Routes**: `/app/api` contains REST API endpoints
- **Layouts**: `layout.tsx` files define shared UI for route segments
- **Special Files**: `page.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`

#### `/components` - Reusable UI Components
- **`/ui`** - Base design system components (buttons, inputs, dialogs)
- **`/admin`** - Admin-specific components
- **`/cart`** - Shopping cart components
- **`/home`** - Homepage sections
- **`/product`** - Product display components
- **`/layout`** - Header, footer, navigation components

#### `/lib` - Utilities and Configuration
- **`/supabase`** - Database client configuration
- **`/admin`** - Admin-specific utilities
- **`types.ts`** - Application type definitions
- **`database.types.ts`** - Auto-generated Supabase types
- **`data.ts`** - Data fetching functions
- **`utils.ts`** - General utility functions

#### `/store` - State Management
- **Zustand stores** for cart, wishlist, and global state
- Persistent storage configuration

## Key Conventions

### File Naming
- **Components**: PascalCase (e.g., `ProductCard.tsx`)
- **Pages**: lowercase with `page.tsx` suffix
- **API Routes**: lowercase with `route.ts` suffix
- **Types**: camelCase interfaces and types

### Import Patterns
- Use `@/` alias for absolute imports from project root
- Group imports: external libraries, then internal modules
- Prefer named exports over default exports for utilities

### Component Structure
- Co-locate related components in feature folders
- Use `_components` folders for page-specific components
- Separate UI components from business logic components

### Database Integration
- Use typed Supabase clients (`client.ts`, `server.ts`)
- Separate database types from application types
- Handle both client-side and server-side data fetching

### Admin vs Public Routes
- **`/app/admin`** - Protected admin interface
- **`/app/api/admin`** - Admin-only API endpoints
- **Public routes** - Customer-facing pages and APIs

### State Management Pattern
- Zustand stores in `/store` directory
- Persistent storage for cart and user preferences
- Server state managed through React Server Components