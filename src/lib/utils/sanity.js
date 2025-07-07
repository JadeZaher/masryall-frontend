import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID || 'your-project-id'
const dataset = import.meta.env.VITE_SANITY_DATASET || 'production'
const apiVersion = '2023-12-01'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true, // Set to false if statically generating pages, using ISR or tag-based revalidation
})

const builder = imageUrlBuilder(client)

export function urlFor(source) {
  return builder.image(source)
}

// BLOG & CONTENT FUNCTIONS

// Fetch all blog posts
export async function getBlogPosts() {
  return client.fetch(`
    *[_type == "blogPost"] | order(publishedAt desc) {
      _id,
      title,
      slug,
      author->{
        name,
        slug,
        image
      },
      mainImage {
        asset,
        alt
      },
      categories[]->{
        title,
        slug,
        color
      },
      publishedAt,
      featured,
      excerpt,
      _createdAt
    }
  `)
}

// Fetch featured blog posts
export async function getFeaturedBlogPosts() {
  return client.fetch(`
    *[_type == "blogPost" && featured == true] | order(publishedAt desc) {
      _id,
      title,
      slug,
      author->{
        name,
        slug,
        image
      },
      mainImage {
        asset,
        alt
      },
      categories[]->{
        title,
        slug,
        color
      },
      publishedAt,
      featured,
      excerpt,
      _createdAt
    }
  `)
}

// Fetch a single blog post by slug
export async function getBlogPost(slug) {
  return client.fetch(`
    *[_type == "blogPost" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      author->{
        name,
        slug,
        image,
        bio,
        social
      },
      mainImage {
        asset,
        alt
      },
      categories[]->{
        title,
        slug,
        color
      },
      publishedAt,
      featured,
      excerpt,
      body,
      _createdAt
    }
  `, { slug })
}

// Fetch blog posts by category
export async function getBlogPostsByCategory(categorySlug) {
  return client.fetch(`
    *[_type == "blogPost" && $categorySlug in categories[]->slug.current] | order(publishedAt desc) {
      _id,
      title,
      slug,
      author->{
        name,
        slug,
        image
      },
      mainImage {
        asset,
        alt
      },
      categories[]->{
        title,
        slug,
        color
      },
      publishedAt,
      featured,
      excerpt,
      _createdAt
    }
  `, { categorySlug })
}

// Fetch all categories
export async function getCategories() {
  return client.fetch(`
    *[_type == "category"] | order(title asc) {
      _id,
      title,
      slug,
      description,
      color
    }
  `)
}

// Fetch all authors
export async function getAuthors() {
  return client.fetch(`
    *[_type == "author"] | order(name asc) {
      _id,
      name,
      slug,
      image,
      bio,
      social
    }
  `)
}

// Fetch a single author by slug
export async function getAuthor(slug) {
  return client.fetch(`
    *[_type == "author" && slug.current == $slug][0] {
      _id,
      name,
      slug,
      image,
      bio,
      social
    }
  `, { slug })
}

// Fetch pages
export async function getPages() {
  return client.fetch(`
    *[_type == "page"] | order(_createdAt desc) {
      _id,
      title,
      slug,
      content,
      seo
    }
  `)
}

// Fetch a single page by slug
export async function getPage(slug) {
  return client.fetch(`
    *[_type == "page" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      content,
      seo
    }
  `, { slug })
}

// Fetch site settings
export async function getSettings() {
  return client.fetch(`
    *[_type == "settings"][0] {
      title,
      description,
      logo {
        asset,
        alt
      },
      navigation,
      footer,
      socialMedia
    }
  `)
}

// E-COMMERCE FUNCTIONS (Optional)

// Fetch all products
export async function getProducts() {
  return client.fetch(`
    *[_type == "product" && availableForSale == true] | order(_createdAt desc) {
      _id,
      title,
      slug,
      description,
      price,
      compareAtPrice,
      images[] {
        asset,
        alt
      },
      category->{
        title,
        slug
      },
      tags,
      availableForSale,
      variants
    }
  `)
}

// Fetch a single product by slug
export async function getProduct(slug) {
  return client.fetch(`
    *[_type == "product" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      description,
      price,
      compareAtPrice,
      images[] {
        asset,
        alt
      },
      category->{
        title,
        slug
      },
      tags,
      availableForSale,
      variants
    }
  `, { slug })
}

// Fetch all collections
export async function getCollections() {
  return client.fetch(`
    *[_type == "collection"] | order(_createdAt desc) {
      _id,
      title,
      slug,
      description,
      image {
        asset,
        alt
      },
      featured
    }
  `)
}

// Fetch featured collections
export async function getFeaturedCollections() {
  return client.fetch(`
    *[_type == "collection" && featured == true] | order(_createdAt desc) {
      _id,
      title,
      slug,
      description,
      image {
        asset,
        alt
      },
      featured
    }
  `)
}
