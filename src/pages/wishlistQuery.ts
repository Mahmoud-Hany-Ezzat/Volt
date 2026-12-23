import { getProducts } from '@/data/catalog'
import { getWishlist, setSaved } from '@/data/wishlist'

/** The saved products, after dropping any the catalogue no longer has. */
export async function loadWishlist() {
  const products = await getProducts(getWishlist())
  for (const slug of getWishlist()) {
    if (!products.some((product) => product.slug === slug)) setSaved(slug, false)
  }
  return products
}
