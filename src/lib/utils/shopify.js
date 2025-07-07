// Create an empty response object for graceful error handling
export const emptyShopifyResponse = {
  products: {
    edges: []
  },
  collections: {
    edges: []
  },
  cart: {
    lines: {
      edges: []
    },
    estimatedCost: {
      totalAmount: {
        amount: "0",
        currencyCode: "USD"
      }
    }
  }
};

export async function shopifyFetch({ query, variables }) {
  const endpoint =
    import.meta.env.VITE_SHOPIFY_API_ENDPOINT ||
    'https://next-js-store.myshopify.com/api/2021-10/graphql.json';
  const key =
    import.meta.env.VITE_SHOPIFY_STOREFRONT_API_TOKEN || 'ef7d41c7bf7e1c214074d0d3047bcd7b';

  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': key
      },
      body: { query, variables } && JSON.stringify({ query, variables })
    });
    
    if (!result.ok) {
      console.error('Shopify API error:', result.status);
      return {
        status: result.status,
        body: { data: emptyShopifyResponse }
      };
    }

    const json = await result.json();
    // If there's no data, return empty response object
    if (!json.data) {
      console.warn('No data in Shopify response');
      return {
        status: json.status || 200,
        body: { data: emptyShopifyResponse }
      };
    }

    return {
      status: result.status,
      body: json
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      status: 500,
      error: 'Error receiving data',
      body: { data: emptyShopifyResponse }
    };
  }
}

export async function getAllProducts() {
  return shopifyFetch({
    query: `{
      products(sortKey: TITLE, first: 100) {
          edges{
            node {
                id
                handle
                availableForSale
                title
                description
                descriptionHtml
                options {
                    id
                    name
                    values
                }
                priceRange {
                    maxVariantPrice {
                        amount
                        currencyCode
                    }
                    minVariantPrice {
                        amount
                        currencyCode
                    }
                }
                variants(first: 250) {
                    pageInfo {
                        hasNextPage
                        hasPreviousPage
                    }
                    edges {
                        node {
                            id
                            title
                            sku
                            availableForSale
                            requiresShipping
                            selectedOptions {
                                name
                                value
                            }
                            priceV2 {
                                amount
                                currencyCode
                            }
                            compareAtPriceV2 {
                                amount
                                currencyCode
                            }
                        }
                    }
                }
                images(first: 20) {
                    pageInfo {
                        hasNextPage
                        hasPreviousPage
                    }
                    edges {
                        node {
                        originalSrc
                        altText
                        width
                        height
                        }
                    }
                }
            }
        }
      }
    }`
  });
}

export async function getAllCollections() {
  return shopifyFetch({
    query: `{
        collections(first: 100) {
             edges {
                node {
                    handle
                    products(
                        first: 100,
                        sortKey: TITLE

                    ) {
                        edges{
                            node {
                                id
                                handle
                                availableForSale
                                title
                                description
                                descriptionHtml
                                options {
                                    id
                                    name
                                    values
                                }
                                priceRange {
                                    maxVariantPrice {
                                        amount
                                        currencyCode
                                    }
                                    minVariantPrice {
                                        amount
                                        currencyCode
                                    }
                                }
                                variants(first: 250) {
                                    pageInfo {
                                        hasNextPage
                                        hasPreviousPage
                                    }
                                    edges {
                                        node {
                                            id
                                            title
                                            sku
                                            availableForSale
                                            requiresShipping
                                            selectedOptions {
                                                name
                                                value
                                            }
                                            priceV2 {
                                                amount
                                                currencyCode
                                            }
                                            compareAtPriceV2 {
                                                amount
                                                currencyCode
                                            }
                                        }
                                    }
                                }
                                images(first: 20) {
                                    pageInfo {
                                        hasNextPage
                                        hasPreviousPage
                                    }
                                    edges {
                                        node {
                                            originalSrc
                                            altText
                                            width
                                            height
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }`
  });
}

export async function loadCart(cartId) {
  // Validate required parameters
  if (!cartId) {
    throw new Error('cartId is required for loadCart');
  }

  if (typeof cartId !== 'string' || cartId.trim() === '') {
    throw new Error('cartId must be a non-empty string');
  }

  return shopifyFetch({
    query: `
        query GetCart($cartId: ID!) {
          cart(id: $cartId) {
            id
            checkoutUrl
            estimatedCost {
              totalAmount {
                amount
                currencyCode
              }
              subtotalAmount {
                amount
                currencyCode
              }
              totalTaxAmount {
                amount
                currencyCode
              }
              totalDutyAmount {
                amount
                currencyCode
              }
            }
            lines(first: 100) {
              edges {
                node {
                  id
                  quantity
                  estimatedCost {
                    subtotalAmount {
                      amount
                      currencyCode
                    }
                    totalAmount {
                      amount
                      currencyCode
                    }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      product {
                        id
                        title
                        handle
                        images(first: 1) {
                          edges {
                            node {
                              originalSrc
                              altText
                              width
                              height
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      `,
    variables: { cartId }
  });
}

export async function getProduct(handle) {
  return shopifyFetch({
    query: ` 
        query getProduct($handle: String!) {
            productByHandle(handle: $handle) {
                id
                handle
                availableForSale
                title
                description
                descriptionHtml
                options {
                id
                name
                values
                }
                priceRange {
                maxVariantPrice {
                    amount
                    currencyCode
                }
                minVariantPrice {
                    amount
                    currencyCode
                }
                }
                variants(first: 250) {
                pageInfo {
                    hasNextPage
                    hasPreviousPage
                }
                edges {
                    node {
                    id
                    title
                    sku
                    availableForSale
                    requiresShipping
                    selectedOptions {
                        name
                        value
                    }
                    priceV2 {
                        amount
                        currencyCode
                    }
                    compareAtPriceV2 {
                        amount
                        currencyCode
                    }
                    }
                }
                }
                images(first: 20) {
                pageInfo {
                    hasNextPage
                    hasPreviousPage
                }
                edges {
                    node {
                    originalSrc
                    altText
                    width
                    height
                    }
                }
                }
            }
        }
    `,
    variables: {
      handle
    }
  });
}

export async function createCart(lineItems = []) {
  // Validate lineItems parameter
  if (!Array.isArray(lineItems)) {
    throw new Error('lineItems must be an array');
  }

  // Validate each line item if provided
  if (lineItems.length > 0) {
    lineItems.forEach((item, index) => {
      if (!item || typeof item !== 'object') {
        throw new Error(`lineItems[${index}] must be an object`);
      }

      if (!item.merchandiseId) {
        throw new Error(`lineItems[${index}].merchandiseId is required`);
      }

      if (typeof item.merchandiseId !== 'string' || item.merchandiseId.trim() === '') {
        throw new Error(`lineItems[${index}].merchandiseId must be a non-empty string`);
      }

      if (item.quantity !== undefined) {
        if (typeof item.quantity !== 'number' || item.quantity <= 0) {
          throw new Error(`lineItems[${index}].quantity must be a positive number`);
        }
      }
    });
  }

  return shopifyFetch({
    query: `
      mutation cartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart {
            id
            checkoutUrl
            estimatedCost {
              totalAmount {
                amount
                currencyCode
              }
              subtotalAmount {
                amount
                currencyCode
              }
              totalTaxAmount {
                amount
                currencyCode
              }
              totalDutyAmount {
                amount
                currencyCode
              }
            }
            lines(first: 100) {
              edges {
                node {
                  id
                  quantity
                  estimatedCost {
                    subtotalAmount {
                      amount
                      currencyCode
                    }
                    totalAmount {
                      amount
                      currencyCode
                    }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      product {
                        id
                        title
                        handle
                        images(first: 1) {
                          edges {
                            node {
                              originalSrc
                              altText
                              width
                              height
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
    variables: {
      input: {
        lines: lineItems
      }
    }
  });
}

export async function updateCart({ cartId, lineId, variantId, quantity }) {
  // Validate required parameters
  if (!cartId) {
    throw new Error('cartId is required for updateCart');
  }

  if (!lineId) {
    throw new Error('lineId is required for updateCart');
  }

  if (quantity === undefined || quantity === null) {
    throw new Error('quantity is required for updateCart');
  }

  if (typeof cartId !== 'string' || cartId.trim() === '') {
    throw new Error('cartId must be a non-empty string');
  }

  if (typeof lineId !== 'string' || lineId.trim() === '') {
    throw new Error('lineId must be a non-empty string');
  }

  if (typeof quantity !== 'number' || quantity < 0) {
    throw new Error('quantity must be a non-negative number');
  }

  // Build the line update object
  const lineUpdate = {
    id: lineId,
    quantity: quantity
  };

  // Only include merchandiseId if provided (for variant changes)
  if (variantId) {
    if (typeof variantId !== 'string' || variantId.trim() === '') {
      throw new Error('variantId must be a non-empty string when provided');
    }
    lineUpdate.merchandiseId = variantId;
  }

  return shopifyFetch({
    query: `
      mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) {
          cart {
            id
            checkoutUrl
            estimatedCost {
              totalAmount {
                amount
                currencyCode
              }
              subtotalAmount {
                amount
                currencyCode
              }
              totalTaxAmount {
                amount
                currencyCode
              }
              totalDutyAmount {
                amount
                currencyCode
              }
            }
            lines(first: 100) {
              edges {
                node {
                  id
                  quantity
                  estimatedCost {
                    subtotalAmount {
                      amount
                      currencyCode
                    }
                    totalAmount {
                      amount
                      currencyCode
                    }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      product {
                        id
                        title
                        handle
                        images(first: 1) {
                          edges {
                            node {
                              originalSrc
                              altText
                              width
                              height
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
    variables: {
      cartId: cartId,
      lines: [lineUpdate]
    }
  });
}

export async function addToCart({ cartId, variantId, quantity = 1 }) {
  // Validate required parameters
  if (!cartId) {
    throw new Error('cartId is required for addToCart');
  }

  if (!variantId) {
    throw new Error('variantId is required for addToCart');
  }

  if (typeof cartId !== 'string' || cartId.trim() === '') {
    throw new Error('cartId must be a non-empty string');
  }

  if (typeof variantId !== 'string' || variantId.trim() === '') {
    throw new Error('variantId must be a non-empty string');
  }

  if (typeof quantity !== 'number' || quantity <= 0) {
    throw new Error('quantity must be a positive number');
  }

  return shopifyFetch({
    query: `
      mutation addToCart($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart {
            id
            checkoutUrl
            estimatedCost {
              totalAmount {
                amount
                currencyCode
              }
              subtotalAmount {
                amount
                currencyCode
              }
              totalTaxAmount {
                amount
                currencyCode
              }
              totalDutyAmount {
                amount
                currencyCode
              }
            }
            lines(first: 100) {
              edges {
                node {
                  id
                  quantity
                  estimatedCost {
                    subtotalAmount {
                      amount
                      currencyCode
                    }
                    totalAmount {
                      amount
                      currencyCode
                    }
                  }
                  merchandise {
                    ... on ProductVariant {
                      id
                      title
                      product {
                        id
                        title
                        handle
                        images(first: 1) {
                          edges {
                            node {
                              originalSrc
                              altText
                              width
                              height
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
    variables: {
      cartId: cartId,
      lines: [
        {
          merchandiseId: variantId,
          quantity: quantity
        }
      ]
    }
  });
}
