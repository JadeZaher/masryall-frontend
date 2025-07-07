import { createCart, addToCart, updateCart } from '../../lib/utils/shopify.js';
import { error, json } from '@sveltejs/kit';

export async function POST() {
  try {
    const response = await createCart();
    
    if (response.status === 200) {
      return json({ data: response.body.data });
    } else {
      console.error('Failed to create cart:', response);
      error(response.status, 'Failed to create cart');
    }
  } catch (err) {
    console.error('Error creating cart:', err);
    error(500, 'Internal server error');
  }
}

export async function PUT({ request }) {
  try {
    const body = await request.json();
    const response = await updateCart(body);

    if (response.status === 200) {
      return json({ data: response.body.data });
    } else {
      console.error('Failed to update cart:', response);
      error(response.status, 'Failed to update cart');
    }
  } catch (err) {
    console.error('Error updating cart:', err);
    error(500, 'Internal server error');
  }
}

export async function PATCH({ request }) {
  try {
    const body = await request.json();
    const response = await addToCart(body);
    
    if (response.status === 200) {
      console.log('Added to cart:', response.body.data);
      return json({ data: response.body.data });
    } else {
      console.error('Failed to add to cart:', response);
      error(response.status, 'Failed to add to cart');
    }
  } catch (err) {
    console.error('Error adding to cart:', err);
    error(500, 'Internal server error');
  }
}
