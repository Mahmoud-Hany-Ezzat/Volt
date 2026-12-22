import { data, type LoaderFunctionArgs } from 'react-router'
import { getAlternatives, getProduct } from '@/data/catalog'

export async function loadProduct({ params }: LoaderFunctionArgs) {
  const product = await getProduct(params.slug ?? '')
  if (!product) throw data(null, { status: 404 })
  return { product, alternatives: await getAlternatives(product) }
}
