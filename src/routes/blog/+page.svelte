<script>
  import { urlFor } from '$utils/sanity';
  import { formatDate } from '$utils/dates';

  /** @type {{data: import('./$types').PageData}} */
  let { data } = $props();

  let posts = $derived(data.posts || []);
  let featuredPosts = $derived(data.featuredPosts || []);
  let categories = $derived(data.categories || []);
</script>

<svelte:head>
  <title>Blog – Creative Content & Stories</title>
  <meta name="description" content="Explore our latest articles, stories, and creative content." />
</svelte:head>

<div class="min-h-screen bg-base-100">
  <!-- Hero Section -->
  <div class="hero min-h-[60vh] bg-gradient-to-br from-primary to-secondary">
    <div class="hero-content text-center text-primary-content">
      <div class="max-w-md">
        <h1 class="mb-5 text-6xl font-black uppercase tracking-wider">BLOG</h1>
        <p class="mb-5 text-xl">Creative stories, insights, and inspiration</p>
        <div class="flex flex-wrap gap-2 justify-center">
          {#each categories.slice(0, 4) as category}
            <a 
              href="/blog/category/{category.slug.current}" 
              class="btn btn-outline btn-{category.color || 'accent'} btn-sm"
            >
              {category.title}
            </a>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <!-- Featured Posts Grid -->
  {#if featuredPosts.length > 0}
    <section class="py-16 px-4">
      <div class="max-w-7xl mx-auto">
        <h2 class="text-4xl font-black uppercase mb-12 text-center">Featured</h2>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {#each featuredPosts.slice(0, 2) as post, index}
            <div class="card bg-{post.categories?.[0]?.color || 'primary'} text-primary-content shadow-2xl">
              <figure class="aspect-video">
                {#if post.mainImage}
                  <img 
                    src={urlFor(post.mainImage).width(800).height(450).url()} 
                    alt={post.mainImage.alt || post.title}
                    class="w-full h-full object-cover"
                  />
                {/if}
              </figure>
              <div class="card-body">
                <div class="flex flex-wrap gap-2 mb-4">
                  {#each post.categories || [] as category}
                    <div class="badge badge-outline">{category.title}</div>
                  {/each}
                </div>
                <h2 class="card-title text-2xl font-black uppercase">{post.title}</h2>
                {#if post.excerpt}
                  <p class="text-lg">{post.excerpt}</p>
                {/if}
                <div class="card-actions justify-between items-center mt-4">
                  <div class="text-sm opacity-80">
                    {#if post.author}
                      by {post.author.name}
                    {/if}
                    {#if post.publishedAt}
                      • {formatDate(post.publishedAt)}
                    {/if}
                  </div>
                  <a href="/blog/{post.slug.current}" class="btn btn-outline">
                    Read More
                  </a>
                </div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </section>
  {/if}

  <!-- All Posts Grid -->
  <section class="py-16 px-4 bg-base-200">
    <div class="max-w-7xl mx-auto">
      <h2 class="text-4xl font-black uppercase mb-12 text-center">Latest Posts</h2>
      
      <!-- Category Filter -->
      <div class="flex flex-wrap gap-2 justify-center mb-12">
        <button class="btn btn-primary">All</button>
        {#each categories as category}
          <button class="btn btn-{category.color || 'primary'} btn-outline">
            {category.title}
          </button>
        {/each}
      </div>

      <!-- Posts Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {#each posts as post}
          <div class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
            {#if post.mainImage}
              <figure class="aspect-video">
                <img 
                  src={urlFor(post.mainImage).width(400).height(225).url()} 
                  alt={post.mainImage.alt || post.title}
                  class="w-full h-full object-cover"
                />
              </figure>
            {/if}
            <div class="card-body">
              <div class="flex flex-wrap gap-1 mb-2">
                {#each post.categories || [] as category}
                  <div class="badge badge-{category.color || 'primary'} badge-sm">
                    {category.title}
                  </div>
                {/each}
              </div>
              <h2 class="card-title text-lg font-bold">{post.title}</h2>
              {#if post.excerpt}
                <p class="text-sm text-base-content/70 line-clamp-3">{post.excerpt}</p>
              {/if}
              <div class="card-actions justify-between items-center mt-4">
                <div class="text-xs text-base-content/60">
                  {#if post.author}
                    {post.author.name}
                  {/if}
                  {#if post.publishedAt}
                    • {formatDate(post.publishedAt)}
                  {/if}
                </div>
                <a href="/blog/{post.slug.current}" class="btn btn-primary btn-sm">
                  Read
                </a>
              </div>
            </div>
          </div>
        {/each}
      </div>

      {#if posts.length === 0}
        <div class="text-center py-16">
          <h3 class="text-2xl font-bold mb-4">No posts yet</h3>
          <p class="text-base-content/60">Check back soon for new content!</p>
        </div>
