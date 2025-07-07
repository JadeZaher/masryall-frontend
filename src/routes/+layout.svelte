<script>
  import '../app.css';
  import Header from '$components/Header.svelte';
  import Footer from '$components/Footer.svelte';
  import ShoppingCart from '$components/ShoppingCart.svelte';
  import { 
    getCartItems, 
    cart, 
    cartQuantity, 
    initializeCart, 
    initiateCheckout,
    setCheckoutUrl 
  } from '../lib/stores/cart.svelte.js';
  import { onMount } from 'svelte';
  import { createCart } from '$utils/shopify';
  /** @type {{children?: import('svelte').Snippet}} */
  let { children } = $props();

  let cartId = null;
  let checkoutUrl = null;
  let cartCreatedAt = null;
  let showCart = $state(false);
  let loading = false;

  onMount(async () => {
    if (typeof window !== 'undefined') {
      // Initialize the enhanced cart store
      initializeCart();
      
      try {
        cartId = JSON.parse(localStorage?.getItem('cartId')) || null;
      } catch {
        cartId = null;
      }
      try {
        cartCreatedAt = JSON.parse(localStorage?.getItem('cartCreatedAt')) || null;
      } catch {
        cartCreatedAt = null;
      }
      try {
        checkoutUrl = JSON.parse(localStorage?.getItem('cartUrl')) || null;
      } catch {
        checkoutUrl = null;
      }

      let currentDate = Date.now();
      if (cartCreatedAt && !isNaN(cartCreatedAt)) {
        let difference = currentDate - cartCreatedAt;
        let totalDays = Math.ceil(difference / (1000 * 3600 * 24));
        let cartIdExpired = totalDays > 6;
        if (cartId === 'undefined' || cartId === 'null' || cartIdExpired) {
          await callCreateCart();
        }
      } else {
        await callCreateCart();
      }
      await loadCart();
      document.addEventListener('keydown', (e) => {
        let keyCode = e.keyCode;
        if (keyCode === 27) {
          showCart = false;
        }
      });
    }
  });

  async function callCreateCart() {
    const cartRes = await createCart();
    console.log('Cart response:', cartRes);
    if (cartRes.status !== 200) {
      console.error('Failed to create cart:', cartRes);
      return;
    }

    if (cartRes.body?.errors) {
      console.error('GraphQL errors creating cart:', cartRes.body.errors);
      return;
    }

    if (!cartRes.body?.data?.cartCreate?.cart) {
      console.error('No cart data returned from createCart mutation:', cartRes.body);
      return;
    }

    const newCart = cartRes.body.data.cartCreate.cart;
    if (typeof window !== 'undefined') {
      localStorage?.setItem('cartCreatedAt', Date.now());
      localStorage?.setItem('cartId', JSON.stringify(newCart.id));
      localStorage?.setItem('cartUrl', JSON.stringify(newCart.checkoutUrl));
    }
    
    // Update the store with the new checkout URL
    if (newCart.checkoutUrl) {
      setCheckoutUrl(newCart.checkoutUrl);
    }
  }

  async function loadCart() {
    // Only load cart if we have a valid cartId
    if (cartId && cartId !== 'undefined' && cartId !== 'null') {
      await getCartItems();
    }
  }

  async function openCart() {
    await loadCart();
    showCart = true;
  }
  function hideCart() {
    showCart = false;
  }

  async function handleCheckout() {
    // Use the enhanced checkout function from the store
    const result = await initiateCheckout();
    
    if (!result.success) {
      console.error('Checkout failed:', result.error);
      // Error handling is managed by the store and displayed in the ShoppingCart component
    }
  }

  async function addToCart(event) {
    loading = true;
    await fetch('/cart.json', {
      method: 'PATCH',
      body: JSON.stringify({ cartId: cartId, variantId: event.detail.body })
    });
    // Wait for the API to finish before updating cart items
    await loadCart();
    loading = false;
  }

  async function removeProduct(event) {
    loading = true;
    if (typeof window !== 'undefined') {
      try {
        const storedCartId = localStorage?.getItem('cartId');
        if (storedCartId && storedCartId !== 'null' && storedCartId !== 'undefined') {
          cartId = JSON.parse(storedCartId);
        }
      } catch (error) {
        console.error('Error parsing cartId in removeProduct:', error);
      }
    }
    await fetch('/cart.json', {
      method: 'PUT',
      body: JSON.stringify({
        cartId,
        lineId: event.detail.body.lineId,
        quantity: event.detail.body.quantity,
        variantId: event.detail.body.variantId
      })
    });
    await loadCart();
    loading = false;
  }
</script>

<main class={`${showCart ? 'h-screen' : 'min-h-screen'} text-white overflow-hidden`}>
  {#if showCart && !loading}
    <ShoppingCart
      items={cart().items || []}
      onClose={hideCart}
      onRemoveProduct={(variantId, quantity, lineId) => 
        removeProduct({
          detail: {
            body: {
              variantId,
              quantity,
              lineId
            }
          }
        })
      }
      onAddProduct={(variantId) => 
        addToCart({
          detail: {
            body: variantId
          }
        })
      }
      onCheckout={handleCheckout}
    />
  {/if}
  <Header {openCart} />
  <div class="min-h-screen overflow-scroll">
    {@render children?.()}
    <Footer />
  </div>
</main>
