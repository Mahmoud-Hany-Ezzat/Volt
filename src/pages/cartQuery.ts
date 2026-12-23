import { getCart, setQuantity } from '@/data/cart'
import { getProducts } from '@/data/catalog'

/** The products in the cart, after bringing the saved cart in line with the catalogue. */
export async function loadCart() {
  const products = await getProducts(getCart().map(({ slug }) => slug))
  for (const { slug, quantity } of getCart()) {
    const product = products.find((candidate) => candidate.slug === slug)
    if (!product) setQuantity(slug, 0)
    // Sold-out products stay, so the page can say what happened to them.
    else if (product.offer.stock > 0 && quantity > product.offer.stock) setQuantity(slug, product.offer.stock)
  }
  return products
}
