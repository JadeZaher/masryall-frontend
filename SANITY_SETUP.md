# Sanity Studio & Blog Integration Setup Guide

This project now includes a complete Sanity Studio integration focused on blog and content management alongside the existing e-commerce functionality.

## 🎨 Design Features

The integration follows the vibrant, modern design style with:
- **Bold typography** with uppercase headings
- **Bright color schemes** (red, green, blue, yellow themes)
- **DaisyUI components** for consistent styling
- **Grid-based layouts** matching the reference images
- **Responsive design** for all screen sizes

## 📁 Project Structure

```
├── studio/                    # Sanity Studio configuration
│   ├── sanity.config.ts      # Studio configuration
│   ├── schemas/              # Content schemas
│   │   ├── blogPost.ts       # Blog post schema
│   │   ├── author.ts         # Author schema
│   │   ├── category.ts       # Category schema
│   │   ├── page.ts           # Page schema
│   │   └── settings.ts       # Site settings schema
│   └── tsconfig.json         # TypeScript config
├── src/
│   ├── routes/
│   │   ├── blog/             # Blog routes
│   │   │   ├── +page.svelte  # Blog listing page
│   │   │   └── [slug]/       # Individual blog posts
│   │   └── +page.svelte      # Updated homepage
│   ├── utils/
│   │   ├── sanity.js         # Sanity client & queries
│   │   └── dates.js          # Date formatting utilities
│   └── components/           # Existing components
├── tailwind.config.js        # Tailwind + DaisyUI config
└── package.json              # Updated dependencies
```

## 🚀 Setup Instructions

### 1. Create Sanity Project

1. Go to [sanity.io](https://sanity.io) and create a new project
2. Note your **Project ID** and **Dataset** name (usually 'production')

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
# Sanity Configuration
VITE_SANITY_PROJECT_ID=your-project-id-here
VITE_SANITY_DATASET=production

# Existing Shopify Configuration (keep these)
VITE_SHOPIFY_API_ENDPOINT=your-shopify-endpoint
VITE_SHOPIFY_STOREFRONT_API_TOKEN=your-shopify-token
```

### 3. Initialize Sanity Dataset

```bash
# Navigate to studio directory
cd studio

# Install Sanity CLI globally (if not already installed)
npm install -g @sanity/cli

# Login to Sanity
sanity login

# Deploy the studio
sanity deploy

# Create initial dataset
sanity dataset create production
```

### 4. Start Development

```bash
# Start SvelteKit development server
npm run dev

# In a separate terminal, start Sanity Studio
npm run studio
```

## 📝 Content Management

### Sanity Studio Access

- **Studio URL**: `http://localhost:3333` (when running locally)
- **Deployed Studio**: `https://your-project-name.sanity.studio`

### Content Types

1. **Blog Posts** (`blogPost`)
   - Title, slug, content
   - Author reference
   - Categories (with color coding)
   - Featured image
   - Rich text content with images

2. **Authors** (`author`)
   - Name, bio, profile image
   - Social media links

3. **Categories** (`category`)
   - Title, description
   - Color themes (red, green, blue, etc.)

4. **Pages** (`page`)
   - Static pages with rich content

5. **Settings** (`settings`)
   - Site-wide configuration

## 🎨 Design System

### Color Themes

The design uses DaisyUI with custom color themes:
- **Primary**: Red (#ff0000)
- **Secondary**: Green (#00ff00)
- **Accent**: Blue (#0000ff)
- **Warning**: Yellow
- **Error**: Red variants

### Typography

- **Headings**: Font-black, uppercase, large sizes
- **Body**: Clean, readable fonts
- **Buttons**: Bold, colorful, prominent

### Layout

- **Grid-based**: Responsive grid layouts
- **Card components**: Elevated cards with shadows
- **Hero sections**: Full-screen impact areas

## 🔗 Routes

### Blog Routes

- `/blog` - Blog listing page
- `/blog/[slug]` - Individual blog post
- `/blog/category/[slug]` - Posts by category

### Existing Routes

- `/` - Homepage (now includes blog content)
- `/product/[handle]` - Shopify products
- `/search` - Product search
- All existing e-commerce routes remain functional

## 🛠 Development

### Adding New Content Types

1. Create schema in `studio/schemas/`
2. Add to `studio/schemas/index.ts`
3. Create corresponding queries in `src/utils/sanity.js`
4. Build components and routes as needed

### Customizing Design

1. Update `tailwind.config.js` for theme changes
2. Modify DaisyUI theme in the config
3. Update component classes in Svelte files

## 📱 Features

### Blog Features

- ✅ Rich text editing with images
- ✅ Author profiles with social links
- ✅ Category-based organization
- ✅ Featured posts
- ✅ Responsive image handling
- ✅ SEO-friendly URLs

### Design Features

- ✅ Vibrant color schemes
- ✅ Bold typography
- ✅ Grid-based layouts
- ✅ Hover effects and animations
- ✅ Mobile-responsive design
- ✅ DaisyUI component library

### Integration Features

- ✅ Sanity + Shopify data mixing
- ✅ Blog content on homepage
- ✅ Unified navigation
- ✅ Consistent styling across platforms

## 🚀 Deployment

### Vercel Deployment

The project is configured for Vercel deployment with:
- Environment variables for Sanity
- Static generation for blog posts
- Optimized image handling

### Sanity Studio Deployment

```bash
cd studio
sanity deploy
```

## 📞 Support

For issues or questions:
1. Check Sanity documentation: [sanity.io/docs](https://sanity.io/docs)
2. Review SvelteKit docs: [kit.svelte.dev](https://kit.svelte.dev)
3. DaisyUI components: [daisyui.com](https://daisyui.com)
