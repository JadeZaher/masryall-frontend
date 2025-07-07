import { getBlogPost } from '$utils/sanity';
import { error } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
  try {
    const post = await getBlogPost(params.slug);
    
    if (!post) {
      error(404, 'Blog post not found');
    }

    return {
      post
    };
  } catch (err) {
    console.error('Error loading blog post:', err);
    error(500, 'Failed to load blog post');
  }
}
