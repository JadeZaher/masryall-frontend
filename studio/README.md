# Sanity Studio

This is the Sanity Studio for the SvelteKit Commerce project.

## Setup

1. Create a new Sanity project at [sanity.io](https://sanity.io)
2. Copy your project ID and dataset name
3. Create a `.env` file in the root directory with:
   ```
   SANITY_STUDIO_PROJECT_ID="your-project-id"
   SANITY_STUDIO_DATASET="production"
   SANITY_STUDIO_PREVIEW_URL="http://localhost:5173"
   
   VITE_SANITY_PROJECT_ID="your-project-id"
   VITE_SANITY_DATASET="production"
   ```

## Development

Run the studio in development mode:
```bash
npm run studio
```

## Deployment

Build and deploy the studio:
```bash
npm run studio:build
npm run studio:deploy
```

## Content Types

- **Product**: E-commerce products with images, pricing, and variants
- **Collection**: Product categories and collections
- **Page**: CMS pages for content management
- **Settings**: Site-wide settings and configuration
