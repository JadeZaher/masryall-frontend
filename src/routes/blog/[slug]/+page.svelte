<script>
  import { urlFor } from '$utils/sanity';
  import { formatDate } from '$utils/dates';

  /** @type {{data: import('./$types').PageData}} */
  let { data } = $props();

  let post = $derived(data.post);
  let author = $derived(post.author);
  let categories = $derived(post.categories || []);
</script>

<svelte:head>
  <title>{post.title} – Blog</title>
  {#if post.excerpt}
    <meta name="description" content={post.excerpt} />
  {/if}
</svelte:head>

<article class="max-w-4xl mx-auto px-4 py-12">
  <!-- Hero Section -->
  <div class="hero min-h-[50vh] rounded-box overflow-hidden mb-12 bg-base-200">
    {#if post.mainImage}
      <div class="hero-content flex-col lg:flex-row-reverse">
        <img 
          src={urlFor(post.mainImage).width(800).height(600).url()} 
          alt={post.mainImage.alt || post.title}
          class="max-w-lg rounded-lg shadow-2xl"
        />
        <div>
          <h1 class="text-5xl font-bold">{post.title}</h1>
          {#if post.excerpt}
            <p class="py-6">{post.excerpt}</p>
          {/if}
          <div class="flex flex-wrap gap-2 mt-4">
            {#each categories as category}
              <div class="badge badge-{category.color || 'primary'}">{category.title}</div>
            {/each}
          </div>
        </div>
      </div>
    {:else}
      <div class="hero-content text-center">
        <div class="max-w-md">
          <h1 class="text-5xl font-bold">{post.title}</h1>
          {#if post.excerpt}
            <p class="py-6">{post.excerpt}</p>
          {/if}
          <div class="flex flex-wrap gap-2 mt-4 justify-center">
            {#each categories as category}
              <div class="badge badge-{category.color || 'primary'}">{category.title}</div>
            {/each}
          </div>
        </div>
      </div>
    {/if}
  </div>

  <!-- Author Card -->
  {#if author}
    <div class="card bg-base-100 shadow-xl mb-12">
      <div class="card-body">
        <div class="flex items-center gap-4">
          {#if author.image}
            <div class="avatar">
              <div class="w-16 rounded-full">
                <img 
                  src={urlFor(author.image).width(64).height(64).url()} 
                  alt={author.name}
                />
              </div>
            </div>
          {/if}
          <div>
            <h2 class="card-title">{author.name}</h2>
            {#if post.publishedAt}
              <p class="text-base-content/60">
                Published on {formatDate(post.publishedAt)}
              </p>
            {/if}
          </div>
        </div>
        {#if author.bio}
          <div class="divider"></div>
          <div class="prose max-w-none">
            {author.bio}
          </div>
        {/if}
        {#if author.social}
          <div class="card-actions justify-end mt-4">
            {#if author.social.twitter}
              <a href={author.social.twitter} class="btn btn-ghost btn-sm">
                Twitter
              </a>
            {/if}
            {#if author.social.instagram}
              <a href={author.social.instagram} class="btn btn-ghost btn-sm">
                Instagram
              </a>
            {/if}
            {#if author.social.website}
              <a href={author.social.website} class="btn btn-ghost btn-sm">
                Website
              </a>
            {/if}
          </div>
        {/if}
      </div>
    </div>
  {/if}

  <!-- Content -->
  <div class="prose prose-lg max-w-none">
    {#if Array.isArray(post.body)}
      {#each post.body as block}
        {#if block._type === 'block'}
          <div>{@html block.children.map(child => child.text).join('')}</div>
        {:else if block._type === 'image' && block.asset}
          <figure>
            <img 
              src={urlFor(block).width(800).url()} 
              alt={block.alt || ''} 
              class="rounded-lg"
            />
            {#if block.caption}
              <figcaption>{block.caption}</figcaption>
            {/if}
          </figure>
        {:else if block._type === 'code'}
          <pre><code>{block.code}</code></pre>
        {/if}
      {/each}
    {/if}
  </div>

  <!-- Navigation -->
  <div class="flex justify-between items-center mt-12 pt-8 border-t">
    <a href="/blog" class="btn btn-ghost">
      ← Back to Blog
    </a>
    <div class="flex gap-2">
      {#each categories as category}
        <a 
          href="/blog/category/{category.slug.current}" 
          class="btn btn-{category.color || 'primary'}"
        >
          More in {category.title}
        </a>
      {/each}
    </div>
  </div>
</article>
