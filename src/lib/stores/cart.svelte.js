import { browser } from '$app/environment';
import { loadCart } from '$utils/shopify';

// Enhanced cart state with better structure using runes
const defaultCart = {
  items: [],
  total: 0,
  count: 0
};

// Initialize cart from localStorage immediately
function initializeFromLocalStorage() {
  if (browser) {
    try {
      const savedCart = localStorage.getItem('cart');
      const savedCartQuantity = localStorage.getItem('cartQuantity');
      
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        return {
          cart: parsedCart,
          quantity: savedCartQuantity ? JSON.parse(savedCartQuantity) : parsedCart.count || 0
        };
      } else if (savedCartQuantity) {
        return {
          cart: defaultCart,
          quantity: JSON.parse(savedCartQuantity)
        };
      }
    } catch (error) {
      console.error('Error parsing saved cart:', error);
    }
  }
  return {
    cart: defaultCart,
    quantity: 0
  };
}

// Initialize with localStorage data
const initialData = initializeFromLocalStorage();

// Cart state using runes - create internal state that we don't reassign
const cartState = $state({
  quantity: initialData.quantity,
  cart: initialData.cart,
  search: ''
});

// Export getters for the state values
export const cartQuantity = () => cartState.quantity;
export const cart = () => cartState.cart;
export const search = () => cartState.search;

// Enhanced cart management functions using runes
export const addToCart = (product, variant, quantity = 1) => {
  const existingItem = cartState.cart.items.find(
    item => item.variant?.id === variant?.id || item.node?.merchandise?.id === variant?.id
  );
  
  if (existingItem) {
    if (existingItem.quantity) {
      existingItem.quantity += quantity;
    } else if (existingItem.node) {
      existingItem.node.quantity += quantity;
    }
  } else {
    // Support both new format and existing Shopify format
    const newItem = variant?.id ? {
      product,
      variant,
      quantity
    } : {
      node: {
        id: variant?.id || product?.id,
        quantity,
        merchandise: {
          id: variant?.id || product?.id,
          product: product,
          title: variant?.title || product?.title
        },
        estimatedCost: {
          totalAmount: {
            amount: variant?.price || product?.price || 0
          }
        }
      }
    };
    cartState.cart.items.push(newItem);
  }
  
  // Recalculate totals
  cartState.cart.count = cartState.cart.items.reduce((sum, item) => {
    return sum + (item.quantity || item.node?.quantity || 0);
  }, 0);
  
  cartState.cart.total = cartState.cart.items.reduce((sum, item) => {
    const price = item.variant?.price || item.node?.estimatedCost?.totalAmount?.amount || 0;
    const qty = item.quantity || item.node?.quantity || 0;
    return sum + (parseFloat(price) * qty);
  }, 0);
  
  // Update cartQuantity
  cartState.quantity = cartState.cart.count;
  
  // Persist to localStorage
  if (browser) {
    localStorage.setItem('cart', JSON.stringify(cartState.cart));
    localStorage.setItem('cartQuantity', JSON.stringify(cartState.cart.count));
    localStorage.setItem('cartTotal', JSON.stringify(cartState.cart.total));
  }
};

export const removeFromCart = (itemId, quantity = null) => {
  const itemIndex = cartState.cart.items.findIndex(
    item => (item.variant?.id === itemId) || (item.node?.id === itemId) || (item.node?.merchandise?.id === itemId)
  );
  
  if (itemIndex !== -1) {
    if (quantity === null || quantity === 0) {
      // Remove entire item
      cartState.cart.items.splice(itemIndex, 1);
    } else {
      // Update quantity
      const item = cartState.cart.items[itemIndex];
      if (item.quantity) {
        item.quantity = quantity;
      } else if (item.node) {
        item.node.quantity = quantity;
      }
    }
  }
  
  // Recalculate totals
  cartState.cart.count = cartState.cart.items.reduce((sum, item) => {
    return sum + (item.quantity || item.node?.quantity || 0);
  }, 0);
  
  cartState.cart.total = cartState.cart.items.reduce((sum, item) => {
    const price = item.variant?.price || item.node?.estimatedCost?.totalAmount?.amount || 0;
    const qty = item.quantity || item.node?.quantity || 0;
    return sum + (parseFloat(price) * qty);
  }, 0);
  
  // Update cartQuantity
  cartState.quantity = cartState.cart.count;
  
  // Persist to localStorage
  if (browser) {
    localStorage.setItem('cart', JSON.stringify(cartState.cart));
    localStorage.setItem('cartQuantity', JSON.stringify(cartState.cart.count));
    localStorage.setItem('cartTotal', JSON.stringify(cartState.cart.total));
  }
};

export const updateCartItemQuantity = (itemId, newQuantity) => {
  const item = cartState.cart.items.find(
    item => (item.variant?.id === itemId) || (item.node?.id === itemId) || (item.node?.merchandise?.id === itemId)
  );
  
  if (item) {
    if (item.quantity !== undefined) {
      item.quantity = newQuantity;
    } else if (item.node) {
      item.node.quantity = newQuantity;
    }
    
    // Recalculate totals
    cartState.cart.count = cartState.cart.items.reduce((sum, item) => {
      return sum + (item.quantity || item.node?.quantity || 0);
    }, 0);
    
    cartState.cart.total = cartState.cart.items.reduce((sum, item) => {
      const price = item.variant?.price || item.node?.estimatedCost?.totalAmount?.amount || 0;
      const qty = item.quantity || item.node?.quantity || 0;
      return sum + (parseFloat(price) * qty);
    }, 0);
    
    // Update cartQuantity
    cartState.quantity = cartState.cart.count;
    
    // Persist to localStorage
    if (browser) {
      localStorage.setItem('cart', JSON.stringify(cartState.cart));
      localStorage.setItem('cartQuantity', JSON.stringify(cartState.cart.count));
      localStorage.setItem('cartTotal', JSON.stringify(cartState.cart.total));
    }
  }
};

export const clearCart = () => {
  cartState.cart.items = [];
  cartState.cart.total = 0;
  cartState.cart.count = 0;
  cartState.quantity = 0;
  if (browser) {
    localStorage.removeItem('cart');
    localStorage.removeItem('cartQuantity');
    localStorage.removeItem('cartTotal');
  }
};

// Load cart from localStorage on initialization
export const initializeCart = () => {
  if (browser) {
    const savedCart = localStorage.getItem('cart');
    const savedCartQuantity = localStorage.getItem('cartQuantity');
    
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        cartState.cart = parsedCart;
        
        // Use saved cart quantity if available, otherwise calculate from cart
        if (savedCartQuantity) {
          const quantity = JSON.parse(savedCartQuantity);
          cartState.quantity = quantity;
        } else {
          cartState.quantity = parsedCart.count || 0;
        }
      } catch (error) {
        console.error('Error parsing saved cart:', error);
        cartState.cart = { ...defaultCart };
        cartState.quantity = 0;
      }
    } else if (savedCartQuantity) {
      // If we have cart quantity but no cart data, just set the quantity
      try {
        const quantity = JSON.parse(savedCartQuantity);
        cartState.quantity = quantity;
      } catch (error) {
        console.error('Error parsing saved cart quantity:', error);
        cartState.quantity = 0;
      }
    }
  }
};

// Legacy function for backward compatibility with existing Shopify integration
export const getCartItems = async () => {
  let cartId = null;
  
  // Safely parse cartId from localStorage
  try {
    const storedCartId = localStorage.getItem('cartId');
    if (storedCartId && storedCartId !== 'null' && storedCartId !== 'undefined') {
      cartId = JSON.parse(storedCartId);
    }
  } catch (error) {
    console.error('Error parsing cartId from localStorage:', error);
    cartId = null;
  }

  // If no valid cartId, return empty response and update state
  if (!cartId) {
    cartState.quantity = 0;
    cartState.cart.items = [];
    
    // Clear localStorage values
    if (browser) {
      localStorage.setItem('cartQuantity', JSON.stringify(0));
      localStorage.setItem('cart', JSON.stringify(defaultCart));
      localStorage.setItem('cartTotal', JSON.stringify(0));
    }
    return {
      body: {
        data: {
          cart: {
            lines: {
              edges: []
            }
          }
        }
      }
    };
  }

  try {
    const shopifyResponse = await loadCart(cartId);

    const cartItems = shopifyResponse.body?.data?.cart?.lines?.edges || [];
    let sum = 0;
    cartItems.forEach((d) => {
      sum += d.node.quantity;
    });
    
    // Update state with Shopify format
    cartState.quantity = sum;
    cartState.cart.items = cartItems;
    cartState.cart.count = sum;
    
    // Persist updated cart data to localStorage
    if (browser) {
      localStorage.setItem('cartQuantity', JSON.stringify(sum));
      const updatedCart = {
        items: cartItems,
        count: sum,
        total: cartItems.reduce((total, item) => {
          return total + (parseFloat(item.node?.estimatedCost?.totalAmount?.amount || 0) * (item.node?.quantity || 0));
        }, 0)
      };
      cartState.cart.total = updatedCart.total;
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      localStorage.setItem('cartTotal', JSON.stringify(updatedCart.total));
    }
    
    return shopifyResponse;
  } catch (error) {
    console.error('Error loading cart:', error);
    cartState.quantity = 0;
    cartState.cart.items = [];
    return {
      body: {
        data: {
          cart: {
            lines: {
              edges: []
            }
          }
        }
      }
    };
  }
};
