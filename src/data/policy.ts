/**
 * What the store has decided about buying, in the order the help page shows it. The text is in
 * `strings.ts` under `policy.*`; the advisor and the help page both read it from there.
 */
export const policyTopics = ['delivery', 'payment', 'returns', 'warranty'] as const

export type PolicyTopic = (typeof policyTopics)[number]
