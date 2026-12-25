import type { LoaderFunctionArgs } from 'react-router'

/** The URL parameter holding the ids of needs the shopper removed. */
export const REMOVED = 'without'

export async function loadSearch({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams
  const query = (params.get('q') ?? '').trim().slice(0, 200)
  // Loaded on first use: only this page needs the word lists.
  const { search } = await import('@/data/search')
  return { query, ...(await search(query, params.getAll(REMOVED))) }
}
