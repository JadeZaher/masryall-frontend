import { getBlogPosts, getFeaturedBlogPosts, getCategories } from '$utils/sanity';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load() {
  try {
    const [allPosts, featuredPosts, categories] = await Promise.all([
      getBlogPosts().catch(() => []),
      getFeaturedBlogPosts().catch(() => []),
      getCategories().catch(() => [])
    ]);

    return {
      posts: allPosts,
      featuredPosts,
      categories
    };
  } catch (err) {
    console.error('Error loading blog data:', err);
    error(500, 'Failed to load blog data');
  }
}
