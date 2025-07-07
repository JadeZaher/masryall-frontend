<script>
  import GridTile from '$components/GridTile.svelte';
  import DescriptionToggle from '$components/DescriptionToggle.svelte';
  import Icons from '$components/Icons.svelte';
  import { getCartItems, addToCart as addToCartStore } from '../../../lib/stores/cart.svelte.js';

  /** @type {{data: import('./$types').PageData}} */
  let { data } = $props();

  let selectedOptions = $state(data?.body?.product?.options ? data.body.product.options.reduce((acc, option) => ({
        ...acc,
        [option.name]: option.values[0]
      }), {}) : {});
  let cartLoading = $state(false);
  let currentImageIndex = $state(0);

  let highlightedImageSrc = $derived(data?.body?.product?.images?.edges[currentImageIndex]?.node?.originalSrc);

  function changeHighlightedImage(direction) {
    if (direction === 'next') {
      if (currentImageIndex + 1 < data?.body?.product?.images?.edges.length) {
        currentImageIndex = currentImageIndex + 1;
      } else {
        currentImageIndex = 0;
      }
    } else {
      if (currentImageIndex === 0) {
        currentImageIndex = data?.body?.product?.images?.edges.length - 1;
      } else {
        currentImageIndex = currentImageIndex - 1;
      }
    }
  }

  async function addToCart() {
    cartLoading = true;
    
    // Find the selected variant based on selected options
    let selectedVariant = null;
    data.body.product.variants.edges.forEach((variant) => {
      let result = variant.node.selectedOptions.every((option) => {
        return selectedOptions[option.name] === option.value;
      });
      if (result) {
        selectedVariant = variant.node;
      }
    });

    if (selectedVariant) {
      // Use the cart store's addToCart function with runes
      addToCartStore(data.body.product, selectedVariant, 1);
      
      // Also update the server-side cart for Shopify integration
      try {
        let cartId = null;
        if (typeof window !== 'undefined') {
          const storedCartId = localStorage.getItem('cartId');
          if (storedCartId && storedCartId !== 'null' && storedCartId !== 'undefined') {
            try {
              cartId = JSON.parse(storedCartId);
              // Validate that cartId is a string and looks like a Shopify cart ID
              if (typeof cartId !== 'string' || cartId.trim() === '' || !cartId.startsWith('gid://shopify/Cart/')) {
                cartId = null;
              }
            } catch (parseError) {
              console.warn('Invalid cartId in localStorage, will create new cart');
              cartId = null;
            }
          }
        }

        // If no valid cartId exists, create a new cart first
        if (!cartId) {
          console.log('No valid cart found, creating new cart...');
          const createCartRes = await fetch('/cart.json', {
            method: 'POST'
          });
          
          if (createCartRes.ok) {
            const createCartData = await createCartRes.json();
            cartId = createCartData.data?.cartCreate?.cart?.id || createCartData.data?.cart?.id;
            
            if (cartId && typeof window !== 'undefined') {
              localStorage.setItem('cartId', JSON.stringify(cartId));
              console.log('New cart created with ID:', cartId);
            } else {
              throw new Error('Failed to get cart ID from create cart response');
            }
          } else {
            throw new Error(`Failed to create cart: ${createCartRes.statusText}`);
          }
        }

        // Now add the item to the cart
        const res = await fetch('/cart.json', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ cartId: cartId, variantId: selectedVariant.id, quantity: 1 })
        });
        
        if (res.ok) {
          console.log('Successfully added to cart');
          // Sync with Shopify cart data
          await getCartItems();
        } else {
          const errorData = await res.text();
          console.error('Failed to add to cart:', res.statusText, errorData);
          
          // If cart ID is invalid, clear it and try again
          if (res.status === 400 || res.status === 404) {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('cartId');
              console.log('Cleared invalid cartId, please try adding to cart again');
            }
          }
        }
      } catch (error) {
        console.error('Error adding to cart:', error);
        
        // Clear potentially invalid cartId on error
        if (typeof window !== 'undefined') {
          localStorage.removeItem('cartId');
        }
      }
    } else {
      console.error('No variant selected');
    }

    cartLoading = false;
  }
</script>

<svelte:head>
  <title>{data.body.product.title}</title>
</svelte:head>

<div>
  {#if data.body.product}
    <div class="flex flex-col md:flex-row">
      <div class="md:w-2/3">
        {#key highlightedImageSrc}
          <div class="relative h-4/5 bg-light">
            <GridTile
              title={data.body.product.title}
              price={data.body.product.priceRange.maxVariantPrice.amount}
              currencyCode={data.body.product.priceRange.maxVariantPrice.currencyCode}
              imageSrc={highlightedImageSrc}
            />
            {#if data.body.product?.images?.edges.length > 1}
              <div class="absolute right-0 bottom-0 z-40 p-6 ">
                <button
                  onclick={() => changeHighlightedImage('back')}
                  class="border border-b border-t border-l border-black py-4 px-8"
                  aria-label="Previous image"
                >
                  <Icons type="arrowLeft" />
                </button>
                <button
                  onclick={() => changeHighlightedImage('next')}
                  class="-ml-1 border border-black py-4 px-8"
                  aria-label="Next image"
                >
                  <Icons type="arrowRight" />
                </button>
              </div>
            {/if}
          </div>
        {/key}
        <div class="flex h-1/5 ">
          {#each data.body.product.images.edges as variant, i}
            <button
              onclick={() => {
                currentImageIndex = i;
              }}
              class="h-full w-1/4 bg-white"
              aria-label={`View image ${i + 1}`}
            >
              <GridTile imageSrc={variant.node.originalSrc} removeLabels={true} />
            </button>
          {/each}
        </div>
      </div>
      <div class="h-full p-6 md:w-1/3">
        {#each data.body.product.options as option}
          <div class="mb-8">
            <div class="mb-4 text-sm uppercase tracking-wide">{option.name}</div>
            <div class="flex">
              {#each option.values as value}
                <button
                  onclick={() => {
                    selectedOptions = { ...selectedOptions, [option.name]: value };
                  }}
                  class={`${value.length <= 3 ? 'w-12' : 'px-2'} ${
                    selectedOptions[option.name] === value ? 'opacity-100' : 'opacity-60'
                  } transition duration-300 ease-in-out hover:scale-110 hover:opacity-100 border-white h-12 mr-3 flex items-center justify-center rounded-full border cursor-pointer`}
                >
                  {value}
                </button>
              {/each}
            </div>
          </div>
        {/each}
        <p class="text-sm">{data.body.product.description}</p>
        <div class="mt-8 flex items-center justify-between">
          <div class="flex items-center">
            <div class="mr-1">
              <Icons type="star" />
            </div>
            <div class="mr-1">
              <Icons type="star" />
            </div>
            <div class="mr-1">
              <Icons type="star" />
            </div>
            <div class="mr-1">
              <Icons type="star" />
            </div>
            <div class="mr-1 opacity-50">
              <Icons type="star" />
            </div>
          </div>
          <div class="text-sm opacity-50">36 Reviews</div>
        </div>
        <button
          onclick={addToCart}
          class="mt-6 cursor-pointer flex w-full items-center justify-center bg-light p-4 text-sm uppercase tracking-wide text-black opacity-90 hover:opacity-100"
        >
          <span>Add To Cart</span>
          {#if cartLoading}
            <div class="lds-ring ml-4">
              <div></div>
              <div></div>
              <div></div>
              <div></div>
            </div>
          {/if}
        </button>
        <DescriptionToggle
          title="Care"
          description="This is a limited edition production run. Printing starts when the drop ends."
        />
        <DescriptionToggle
          title="Details"
          description="This is a limited edition production run. Printing starts when the drop ends. Reminder: Bad Boys For Life. Shipping may take 10+ days due to COVID-19."
        />
      </div>
    </div>
    <div class="px-4 py-8">
      <div class="mb-4 text-3xl font-bold">Related Products</div>
      <ul class="grid grid-flow-row grid-cols-2 gap-4 md:grid-cols-4">
        {#each data.body.featuredProducts as product (product.node.id)}
          <li>
            <div
              class="group relative block aspect-square overflow-hidden border border-white/20 bg-zinc-800/50"
            >
              <GridTile
                removeLabels={true}
                imageSrc={product.node.images.edges[0].node.originalSrc}
                href={`/product/${product.node.handle}`}
              />
            </div>
          </li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .lds-ring {
    display: inline-block;
    position: relative;
    width: 20px;
    height: 20px;
  }
  .lds-ring div {
    box-sizing: border-box;
    display: block;
    position: absolute;
    width: 16px;
    height: 16px;
    margin: 2px;
    border: 2px solid #000;
    border-radius: 50%;
    animation: lds-ring 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    border-color: #000 transparent transparent transparent;
  }
  .lds-ring div:nth-child(1) {
    animation-delay: -0.45s;
  }
  .lds-ring div:nth-child(2) {
    animation-delay: -0.3s;
  }
  .lds-ring div:nth-child(3) {
    animation-delay: -0.15s;
  }
  @keyframes lds-ring {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
</style>
