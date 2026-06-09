# Task 1 - Family Tree Management Website (Silsilah Keluarga)

## Work Summary
Built a complete family tree management web application in Bahasa Indonesia with the following features:

### Database & Schema
- Updated Prisma schema with `Family` and `Person` models supporting multi-generational family trees
- Includes self-referential relations for parent-child and spouse relationships
- Pushed schema to SQLite database

### Seed Data
- Created comprehensive seed script with two families:
  - **Keluarga Wijaya** (15 members, 3 generations) - Javanese family from Solo
  - **Keluarga Hartono** (7 members, 3 generations) - Family from Surabaya
- Both families include grandparents, parents with spouses, and grandchildren

### API Routes (6 routes)
1. `/api/families` - GET (list with member count), POST (create)
2. `/api/families/[id]` - GET, PUT, DELETE
3. `/api/members` - GET (with search, family, gender filters + pagination), POST (create with bidirectional spouse update)
4. `/api/members/[id]` - GET (with full relations), PUT, DELETE (with spouse cleanup)
5. `/api/tree/[familyId]` - GET nested tree structure for visualization
6. `/api/stats` - GET dashboard statistics with recent members

### Frontend Components (8 components)
1. `stats-cards.tsx` - Dashboard statistics with 5 color-coded cards
2. `family-tree.tsx` - Interactive tree visualization with zoom, pan, recursive rendering
3. `tree-node.tsx` - Individual person card with gender colors and deceased indicator
4. `member-form.tsx` - Form with controlled selects for family/parent/spouse
5. `family-form.tsx` - Simple create/edit family form
6. `member-detail.tsx` - Detailed person view with family relations
7. `member-table.tsx` - Searchable/filterable member list with pagination
8. `family-list.tsx` - Family management grid

### Main Page
- Single-page app with 4 tabs: Beranda, Pohon Keluarga, Daftar Anggota, Keluarga
- Warm amber/gold color theme with dark mode support
- Responsive layout (mobile + desktop)
- Dialog-based forms for CRUD operations
- Toast notifications for user feedback

### Styling
- Custom warm color palette (amber/gold primary, earth tones)
- Gender-coded nodes: teal for male, rose for female
- Deceased indicator (✝) with reduced opacity
- Custom scrollbar styling
- Smooth transitions and hover effects

### Technical Details
- All UI text in Bahasa Indonesia
- Fixed ESLint `react-hooks/set-state-in-effect` errors by restructuring data fetching
- Used `key` prop pattern for form dialog remounting
- Proper search debouncing in member table
- Bidirectional spouse relationship management in API
- Tree algorithm handles cycle prevention with visited set

### Files Created/Modified
- `prisma/schema.prisma` - Updated with Family/Person models
- `prisma/seed.ts` - Seed data script
- `src/app/api/families/route.ts` - Families API
- `src/app/api/families/[id]/route.ts` - Family CRUD
- `src/app/api/members/route.ts` - Members API with filters
- `src/app/api/members/[id]/route.ts` - Member CRUD with relations
- `src/app/api/tree/[familyId]/route.ts` - Tree data endpoint
- `src/app/api/stats/route.ts` - Dashboard stats
- `src/app/globals.css` - Warm color theme
- `src/app/layout.tsx` - Updated metadata and theme provider
- `src/app/page.tsx` - Main SPA page
- `src/components/stats-cards.tsx`
- `src/components/family-tree.tsx`
- `src/components/tree-node.tsx`
- `src/components/member-form.tsx`
- `src/components/family-form.tsx`
- `src/components/member-detail.tsx`
- `src/components/member-table.tsx`
- `src/components/family-list.tsx`
