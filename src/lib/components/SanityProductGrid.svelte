<script>
  import { urlFor } from '$utils/sanity';

  /** @type {Array<any>} */
  export let products = [];
</script>

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {#each products as product}
    <div class="bg-white rounded-lg shadow-md overflow-hidden">
      {#if product.images && product.images[0]}
        <img 
          src={urlFor(product.images[0].asset).width(400).height(300).url()} 
          alt={product.images[0].alt || product.title}
          class="w-full h-[300px] object-cover"
        />
      {/if}
      <div class="p-4">
        <h3 class="text-xl font-semibold mb-2">{product.title}</h3>
        {#if product.description}
          <p class="text-gray-600 mb-4 line-clamp-2">{product.description}</p>
        {/if}
        <div class="flex justify-between items-center">
          <div class="text-lg font-bold">
            ${product.price}
            {#if product.compareAtPrice && product.compareAtPrice > product.price}
              <span class="text-sm text-gray-500 line-through ml-2">
                ${product.compareAtPrice}
              </span>
            {/if}
          </div>
          <a 
            href="/product/{product.slug.current}" 
            class="inline-block bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition-colors"
          >
            View Details
          </a>
        </div>
      </div>
    </div>
  {/each}
</div>
