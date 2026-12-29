import type { UseCase } from './types.ts'

/** The uses shown on the home page, in order. Each needs a `home.for.*` name that search understands. */
export const homeUses = ['university', 'gaming', 'travel', 'football'] as const satisfies UseCase[]
