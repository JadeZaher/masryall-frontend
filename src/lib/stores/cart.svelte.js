import { browser } from '$app/environment';
import { loadCart } from '$utils/shopify';

// Enhanced cart state with better structure using runes
const defaultCart = {
  items: [],
  total: 0,
  count: 0,
  estimatedCost: {
    totalAmount: {
      amount: "0.00",
      currencyCode: "USD"
    },
    subtotalAmount: {
      amount: "0.00",
      currencyCode: "USD"
    },
    totalTaxAmount: {
      amount: "0.00",
      currencyCode: "USD"
    },
    totalDutyAmount: {
      amount: "0.00",
      currencyCode: "USD"
    }
  },
  checkoutUrl: null
};

// Checkout state management
const defaultCheckoutState = {
  isLoading: false,
  error: null,
  url: null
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
  search: '',
  checkout: { ...defaultCheckoutState }
});

// Export getters for the state values
export const cartQuantity = () => cartState.quantity;
export const cart = () => cartState.cart;
export const search = () => cartState.search;
export const checkoutState = () => cartState.checkout;

// Helper function to calculate cart totals from Shopify data
function calculateCartTotals(cartData) {
  if (!cartData?.estimatedCost) {
    return {
      totalAmount: { amount: "0.00", currencyCode: "USD" },
      subtotalAmount: { amount: "0.00", currencyCode: "USD" },
      totalTaxAmount: { amount: "0.00", currencyCode: "USD" },
      totalDutyAmount: { amount: "0.00", currencyCode: "USD" }
    };
  }

  return {
    totalAmount: cartData.estimatedCost.totalAmount || { amount: "0.00", currencyCode: "USD" },
    subtotalAmount: cartData.estimatedCost.subtotalAmount || { amount: "0.00", currencyCode: "USD" },
    totalTaxAmount: cartData.estimatedCost.totalTaxAmount || { amount: "0.00", currencyCode: "USD" },
    totalDutyAmount: cartData.estimatedCost.totalDutyAmount || { amount: "0.00", currencyCode: "USD" }
  };
}

// Helper function to recalculate cart totals from items
function recalculateCartTotals() {
  const items = cartState.cart.items || [];
  
  // Calculate count
  cartState.cart.count = items.reduce((sum, item) => {
    return sum + (item.quantity || item.node?.quantity || 0);
  }, 0);
  
  // Calculate subtotal from individual items
  const subtotal = items.reduce((sum, item) => {
    const price = parseFloat(item.variant?.price || item.node?.estimatedCost?.totalAmount?.amount || 0);
    const qty = item.quantity || item.node?.quantity || 0;
    return sum + (price * qty);
  }, 0);
  
  // Update cart totals
  cartState.cart.total = subtotal;
  cartState.cart.estimatedCost = {
    totalAmount: {
      amount: subtotal.toFixed(2),
      currencyCode: cartState.cart.estimatedCost?.totalAmount?.currencyCode || "USD"
    },
    subtotalAmount: {
      amount: subtotal.toFixed(2),
      currencyCode: cartState.cart.estimatedCost?.subtotalAmount?.currencyCode || "USD"
    },
    totalTaxAmount: {
      amount: "0.00", // Tax calculation would need to be done server-side
      currencyCode: cartState.cart.estimatedCost?.totalTaxAmount?.currencyCode || "USD"
    },
    totalDutyAmount: {
      amount: "0.00", // Duty calculation would need to be done server-side
      currencyCode: cartState.cart.estimatedCost?.totalDutyAmount?.currencyCode || "USD"
    }
  };
  
  // Update cartQuantity
  cartState.quantity = cartState.cart.count;
}

// Export cart total getters
export const getCartTotal = () => cartState.cart.estimatedCost?.totalAmount?.amount || "0.00";
export const getCartSubtotal = () => cartState.cart.estimatedCost?.subtotalAmount?.amount || "0.00";
export const getCartTax = () => cartState.cart.estimatedCost?.totalTaxAmount?.amount || "0.00";
export const getCartDuty = () => cartState.cart.estimatedCost?.totalDutyAmount?.amount || "0.00";
export const getCartCurrency = () => cartState.cart.estimatedCost?.totalAmount?.currencyCode || "USD";
export const getCheckoutUrl = () => cartState.cart.checkoutUrl || cartState.checkout.url;
export const isCheckoutLoading = () => cartState.checkout.isLoading;
export const getCheckoutError = () => cartState.checkout.error;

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
  
  // Recalculate totals using the helper function
  recalculateCartTotals();
  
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
  
  // Recalculate totals using the helper function
  recalculateCartTotals();
  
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
    
    // Recalculate totals using the helper function
    recalculateCartTotals();
    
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
  cartState.cart.estimatedCost = { ...defaultCart.estimatedCost };
  cartState.cart.checkoutUrl = null;
  cartState.quantity = 0;
  cartState.checkout = { ...defaultCheckoutState };
  if (browser) {
    localStorage.removeItem('cart');
    localStorage.removeItem('cartQuantity');
    localStorage.removeItem('cartTotal');
    localStorage.removeItem('cartId');
    localStorage.removeItem('cartUrl');
  }
};

// Helper function to clear all cart-related localStorage data
export const clearCartStorage = () => {
  if (browser) {
    localStorage.removeItem('cart');
    localStorage.removeItem('cartQuantity');
    localStorage.removeItem('cartTotal');
    localStorage.removeItem('cartId');
    localStorage.removeItem('cartUrl');
  }
};

// Checkout management functions
export const setCheckoutLoading = (loading) => {
  cartState.checkout.isLoading = loading;
};

export const setCheckoutError = (error) => {
  cartState.checkout.error = error;
};

export const setCheckoutUrl = (url) => {
  cartState.checkout.url = url;
  cartState.cart.checkoutUrl = url;
  
  // Persist to localStorage
  if (browser && url) {
    localStorage.setItem('cartUrl', JSON.stringify(url));
  }
};

export const clearCheckoutError = () => {
  cartState.checkout.error = null;
};

// Enhanced checkout function with proper error handling and state management
export const initiateCheckout = async () => {
  // Clear any previous errors
  clearCheckoutError();
  setCheckoutLoading(true);

  try {
    // Check if we have items in cart
    if (!cartState.cart.items || cartState.cart.items.length === 0) {
      throw new Error('Your cart is empty. Please add items before checking out.');
    }

    // Get current checkout URL
    let checkoutUrl = getCheckoutUrl();
    
    // If no checkout URL or it's from localStorage, fetch fresh one
    if (!checkoutUrl) {
      const cartId = browser ? localStorage.getItem('cartId') : null;
      
      if (!cartId || cartId === 'null' || cartId === 'undefined') {
        throw new Error('No valid cart found. Please refresh the page and try again.');
      }

      // Fetch fresh cart data to get checkout URL
      const response = await getCartItems();
      
      if (response?.body?.data?.cart?.checkoutUrl) {
        checkoutUrl = response.body.data.cart.checkoutUrl;
        setCheckoutUrl(checkoutUrl);
      } else {
        throw new Error('Unable to generate checkout URL. Please try again.');
      }
    }

    // Validate checkout URL
    if (!checkoutUrl || typeof checkoutUrl !== 'string') {
      throw new Error('Invalid checkout URL. Please refresh your cart and try again.');
    }

    // Open checkout in new tab
    const newWindow = window.open(checkoutUrl, '_blank');
    
    if (!newWindow) {
      throw new Error('Popup blocked. Please allow popups for this site and try again.');
    }

    return { success: true, url: checkoutUrl };

  } catch (error) {
    console.error('Checkout error:', error);
    setCheckoutError(error.message || 'An error occurred during checkout. Please try again.');
    return { success: false, error: error.message };
  } finally {
    setCheckoutLoading(false);
  }
};

// Function to refresh checkout URL
export const refreshCheckoutUrl = async () => {
  try {
    setCheckoutLoading(true);
    clearCheckoutError();

    const cartId = browser ? localStorage.getItem('cartId') : null;
    
    if (!cartId || cartId === 'null' || cartId === 'undefined') {
      throw new Error('No valid cart found');
    }

    // Fetch fresh cart data
    const response = await getCartItems();
    
    if (response?.body?.data?.cart?.checkoutUrl) {
      setCheckoutUrl(response.body.data.cart.checkoutUrl);
      return response.body.data.cart.checkoutUrl;
    } else {
      throw new Error('Unable to refresh checkout URL');
    }
  } catch (error) {
    console.error('Error refreshing checkout URL:', error);
    setCheckoutError(error.message || 'Failed to refresh checkout URL');
    return null;
  } finally {
    setCheckoutLoading(false);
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
  
  // Safely parse cartId from localStorage with better validation
  try {
    const storedCartId = localStorage.getItem('cartId');
    if (storedCartId && storedCartId !== 'null' && storedCartId !== 'undefined') {
      cartId = JSON.parse(storedCartId);
      
      // Validate that cartId is a string and looks like a Shopify cart ID
      if (typeof cartId !== 'string' || cartId.trim() === '' || !cartId.startsWith('gid://shopify/Cart/')) {
        console.warn('Invalid cartId format in localStorage, clearing it');
        cartId = null;
        localStorage.removeItem('cartId');
      }
    }
  } catch (error) {
    console.error('Error parsing cartId from localStorage:', error);
    cartId = null;
    // Clear invalid cartId
    if (browser) {
      localStorage.removeItem('cartId');
    }
  }

  // If no valid cartId, return empty response and update state
  if (!cartId) {
    cartState.quantity = 0;
    cartState.cart.items = [];
    cartState.cart.count = 0;
    cartState.cart.total = 0;
    cartState.cart.estimatedCost = { ...defaultCart.estimatedCost };
    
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

    // Check if the cart response indicates an invalid cart ID
    if (shopifyResponse.body?.errors || !shopifyResponse.body?.data?.cart) {
      console.warn('Cart not found or invalid, clearing cartId');
      if (browser) {
        localStorage.removeItem('cartId');
      }
      
      // Reset cart state
      cartState.quantity = 0;
      cartState.cart.items = [];
      cartState.cart.count = 0;
      cartState.cart.total = 0;
      cartState.cart.estimatedCost = { ...defaultCart.estimatedCost };
      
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

    const cartItems = shopifyResponse.body?.data?.cart?.lines?.edges || [];
    const cartData = shopifyResponse.body?.data?.cart;
    
    let sum = 0;
    cartItems.forEach((d) => {
      sum += d.node.quantity;
    });
    
    // Update state with Shopify format and cost calculations
    cartState.quantity = sum;
    cartState.cart.items = cartItems;
    cartState.cart.count = sum;
    
    // Update checkout URL from Shopify response
    if (cartData?.checkoutUrl) {
      cartState.cart.checkoutUrl = cartData.checkoutUrl;
      cartState.checkout.url = cartData.checkoutUrl;
      
      // Persist checkout URL to localStorage
      if (browser) {
        localStorage.setItem('cartUrl', JSON.stringify(cartData.checkoutUrl));
      }
    }
    
    // Update estimated costs from Shopify response
    if (cartData?.estimatedCost) {
      cartState.cart.estimatedCost = calculateCartTotals(cartData);
      cartState.cart.total = parseFloat(cartState.cart.estimatedCost.totalAmount.amount);
    } else {
      // Fallback calculation if Shopify doesn't provide estimatedCost
      const calculatedTotal = cartItems.reduce((total, item) => {
        return total + (parseFloat(item.node?.estimatedCost?.totalAmount?.amount || 0));
      }, 0);
      
      cartState.cart.estimatedCost = {
        totalAmount: { amount: calculatedTotal.toFixed(2), currencyCode: "USD" },
        subtotalAmount: { amount: calculatedTotal.toFixed(2), currencyCode: "USD" },
        totalTaxAmount: { amount: "0.00", currencyCode: "USD" },
        totalDutyAmount: { amount: "0.00", currencyCode: "USD" }
      };
      cartState.cart.total = calculatedTotal;
    }
    
    // Persist updated cart data to localStorage
    if (browser) {
      localStorage.setItem('cartQuantity', JSON.stringify(sum));
      localStorage.setItem('cart', JSON.stringify(cartState.cart));
      localStorage.setItem('cartTotal', JSON.stringify(cartState.cart.total));
    }
    
    return shopifyResponse;
  } catch (error) {
    console.error('Error loading cart:', error);
    
    // Clear potentially invalid cartId on error
    if (browser) {
      localStorage.removeItem('cartId');
    }
    
    cartState.quantity = 0;
    cartState.cart.items = [];
    cartState.cart.count = 0;
    cartState.cart.total = 0;
    cartState.cart.estimatedCost = { ...defaultCart.estimatedCost };
    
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
