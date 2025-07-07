import { loadCart } from '../../lib/utils/shopify.js';
import { error, json } from '@sveltejs/kit';

export async function GET({ url }) {
  try {
    const cartId = url.searchParams.get('cartId');
    
    if (!cartId) {
      error(400, 'Cart ID is required');
    }

    // Validate cartId format
    if (typeof cartId !== 'string' || cartId.trim() === '' || !cartId.startsWith('gid://shopify/Cart/')) {
      error(400, 'Invalid cart ID format');
    }

    const response = await loadCart(cartId);
    
    if (response.status === 200 && response.body?.data?.cart) {
      const cart = response.body.data.cart;
      
      return json({ 
        success: true,
        checkoutUrl: cart.checkoutUrl,
        cartData: {
          id: cart.id,
          estimatedCost: cart.estimatedCost,
          lines: cart.lines
        }
      });
    } else {
      console.error('Failed to load cart for checkout:', response);
      error(response.status || 500, 'Failed to load cart data');
    }
  } catch (err) {
    console.error('Error fetching checkout URL:', err);
    error(500, 'Internal server error');
  }
}
