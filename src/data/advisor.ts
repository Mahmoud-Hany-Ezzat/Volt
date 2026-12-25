/**
 * The advisor's mocked answers. It matches questions against word lists and answers from the
 * catalogue only; there is no AI yet. The backend will replace the inside of `askAdvisor` with
 * retrieval and tool calling, and keep the answer types, which hold facts instead of finished text.
 */
import { getAlternatives, getKind, getProducts, listProducts } from './catalog.ts'
import { policyTopics, type PolicyTopic } from './policy.ts'
import { everyKeyword, meets, normalize, readQuery, search, words, type Need, type SearchResult } from './search.ts'
import type { Product } from './types.ts'
import { compareVerdict, type Verdict } from './verdict.ts'

export type SpecTopic =
  | 'battery'
  | 'camera'
  | 'charging'
  | 'memory'
  | 'network'
  | 'ports'
  | 'processor'
  | 'screen'
  | 'sound'
  | 'storage'
  | 'weight'

/** One thing the advisor says about a product. Each kind has one place on the product page that backs it up. */
export type Fact =
  | { type: 'spec'; topic: SpecTopic }
  /** `answer` is undefined when the catalogue doesn't say. */
  | { type: 'need'; need: Need; answer: boolean | undefined }
  | { type: 'price' | 'stock' | 'reviews' | 'catch' | 'summary' }

export type Answer =
  | ({ type: 'picks'; /** The question with what was asked before it. */ query: string } & SearchResult)
  | { type: 'product'; product: Product; facts: Fact[] }
  /** `sameType` is false when only a different type is left to offer, such as earbuds for headphones. */
  | { type: 'others'; product: Product; cheaper: boolean; sameType: boolean; others: Product[] }
  | { type: 'compare'; products: Product[]; verdict: Verdict | undefined }
  /** Answered with the same text as the help page. */
  | { type: 'policy'; topics: PolicyTopic[] }
  | { type: 'unknown' }

export interface AdvisorContext {
  /** Slugs of the products on the page the shopper is looking at. */
  onScreen: string[]
  /** The answer before this question, when the shopper is still on the same page. */
  last?: Answer
}

const policyWords: Record<PolicyTopic, RegExp> = {
  // "Cash on delivery" is about paying.
  delivery: words('(?<!on )deliver(?:y|ed)?|shipping|توصيل|شحن مجاني|مصاريف الشحن'),
  payment: words('installments?|instalments?|pay(?:ment)?|cash|تقسيط|قسط|دفع|ادفع|كاش'),
  returns: words('returns?|refunds?|exchange|استرجاع|ارجعه|ارجعها|استبدال'),
  warranty: words('warrant(?:y|ies)|guarantee|ضمان'),
}
const compareWords = words(
  "compare|comparison|vs|versus|differences?|which(?: one)?|better|than|between them|قارن|مقارنه|فرق|انهي|احسن|افضل|ولا|اختار",
)
const othersWords = words('alternatives?|similar|instead|other options?|something else|cheaper|بديل|بدائل|بداله|زيه|زيها|شبهه|غيره|ارخص')
const cheaperWords = words('cheaper|less expensive|ارخص')
const pointingWords = words('it|this|that|its|ده|دي|دا|هو|هي|فيه|فيها')
/** Splits "S24 or iPhone 15" into the products being weighed up. */
const between = /\s(?:vs\.?|versus|or|and|than|with|ولا|او|من|مع|و\s*(?=\p{L}))\s*/u

const topicWords: [SpecTopic, RegExp][] = [
  ['battery', words('batter(?:y|ies)|بطاري\\p{L}*')],
  ['camera', words('cameras?|كامير\\p{L}*')],
  ['charging', words('charg(?:e|es|ing|er)|fast charging|شحن\\p{L}*|بيشحن|شاحن\\p{L}*')],
  ['memory', words('ram|memory|رام\\p{L}*')],
  ['network', words('[45]g|network|شبكه|شبكات')],
  ['ports', words('ports?|usb|usbc|hdmi|مخارج|منافذ|مداخل|وصلات')],
  ['processor', words('processor|cpu|chip|speed|fast|graphics|gpu|معالج\\p{L}*|بروسيسور|سرع\\p{L}*|سريع(?:ه)?|كارت (?:ال)?شاشه')],
  ['screen', words('screen|display|resolution|hz|refresh(?: rate)?|شاش(?:ه|ته|تها)|هرتز')],
  ['sound', words('noise[ -]?cancell?(?:ing|ation)|codecs?|عزل')],
  ['storage', words('storage|space|مساح\\p{L}*|هارد')],
  ['weight', words('weights?|weigh|heavy|light(?:er)?|وزن\\p{L}*|تقيل(?:ه)?|خفيف(?:ه)?')],
]

const factWords: ['price' | 'stock' | 'reviews' | 'catch', RegExp][] = [
  ['price', words('price|cost|how much(?= (?:is|does|for)|\\W*$)|سعر\\p{L}*|بكام')],
  ['stock', words('stock|available|availability|متوفر(?:ه)?|موجود(?:ه)?')],
  ['reviews', words('reviews?|ratings?|people (?:say|think)|تقييم\\p{L}*|راي الناس|اراء')],
  ['catch', words("catch|cons|downsides?|problems?|issues?|wrong|worth|should i buy|عيب\\p{L}*|عيوب\\p{L}*|مشاكل\\p{L}*|يستاهل|اشتريه|اشتريها")],
]

/** Any page's product count above this is a list, not a choice between products. */
const MAX_COMPARED = 3

export async function askAdvisor(question: string, { onScreen, last }: AdvisorContext): Promise<Answer> {
  const text = normalize(question)
  const says = (pattern: RegExp) => text.search(pattern) >= 0
  const products = await listProducts()
  const known = everyKeyword(products)
  const { needs } = readQuery(question, known)

  const policies = policyTopics.filter((topic) => says(policyWords[topic]))
  if (policies.length > 0) return { type: 'policy', topics: policies }

  const viewed = await getProducts(onScreen)
  const discussed = last && 'product' in last ? last.product : undefined
  // With nothing for "it" to mean, "tell me about the PS5" is about the console itself.
  const named = namedIn(text, products, known, viewed.length === 0 && !discussed)

  if (says(compareWords)) {
    const compared = named.length > 0 ? withViewed(named, viewed) : viewed.length > 1 ? viewed : answered(last)
    if (compared.length > 1) {
      const chosen = compared.slice(0, MAX_COMPARED)
      return { type: 'compare', products: chosen, verdict: compareVerdict(chosen) }
    }
  }

  // What "it" is: the product named, else the one on screen, else the one just discussed.
  const pointedAt = viewed.length === 1 ? viewed[0] : discussed
  const type = needs.find(
    (need) =>
      (need.type === 'category' || need.type === 'kind') &&
      // "شاشة" is part of a phone but a product of its own on a page about headphones.
      (!need.implied || (pointedAt?.category === 'audio' && need.type === 'category' && need.categories.includes('tvs'))),
  )
  const asksForAnother = type && pointedAt && !(meets(pointedAt, type) && says(pointingWords))
  const subject = named[0] ?? (asksForAnother ? undefined : pointedAt)

  if (subject) {
    if (says(othersWords)) return findOthers(subject, says(cheaperWords))
    const facts = factsAbout(subject, needs, says, named.length > 0)
    if (facts.length > 0) return { type: 'product', product: subject, facts }
    if (named.length > 0) return { type: 'product', product: subject, facts: [{ type: 'summary' }, { type: 'catch' }] }
    // "Under 20,000" on a phone's page asks for other phones.
    if (needs.length > 0) return pick(`${question} ${subject.category}`)
    return { type: 'unknown' }
  }

  // "And for gaming?" adds to the question before it. The new words go first, so a new budget wins.
  if (needs.length > 0) {
    if (last?.type === 'picks' && !type) return pick(`${question} ، ${last.query}`)
    const compared = !type && last?.type === 'compare' ? last.products[0]?.category : ''
    return pick(`${question} ${compared}`.trim())
  }
  return { type: 'unknown' }
}

async function pick(query: string): Promise<Answer> {
  return { type: 'picks', query, ...(await search(query)) }
}

async function findOthers(product: Product, cheaper: boolean): Promise<Answer> {
  const isWanted = (other: Product) => !cheaper || other.offer.priceEgp < product.offer.priceEgp
  const sameType = (await getAlternatives(product, Infinity)).filter(isWanted)
  // Headphones and earbuds do the same job, so one can stand in for the other. A speaker can't.
  const isHeadphones = (other: Product) => other.category === 'audio' && getKind(other) !== 'speaker'
  const otherType =
    sameType.length === 0 && isHeadphones(product)
      ? (await listProducts({ category: 'audio', filters: { inStock: true }, sort: 'price-desc' })).filter(
          (other) => other.slug !== product.slug && isHeadphones(other) && isWanted(other),
        )
      : []
  const others = [...sameType, ...otherType].slice(0, MAX_COMPARED)
  return { type: 'others', product, cheaper, sameType: otherType.length === 0, others }
}

function factsAbout(product: Product, needs: Need[], says: (pattern: RegExp) => boolean, isNamed: boolean): Fact[] {
  // "5G" is part of some names, so it is only a question about a product already in view.
  const topics = topicWords.filter(([topic, pattern]) => says(pattern) && !(topic === 'network' && isNamed)).map(([topic]) => topic)
  const asked = needs.filter((need) => {
    if (need.type === 'platform') return !isDeviceItself(product, need)
    // "How is the camera?" wants the numbers, not whether it suits photography.
    if (need.type === 'use') return !(need.useCase === 'photography' && topics.includes('camera'))
    if (need.type === 'feature') return need.feature !== 'light'
    return false
  })
  const has = (feature: string) => asked.some((need) => need.type === 'feature' && need.feature === feature)
  const specs = topics.filter(
    (topic) => !(topic === 'charging' && has('wireless-charging')) && !(topic === 'sound' && has('anc')),
  )
  const others = factWords.filter(([, pattern]) => says(pattern)).map(([type]) => type)
  const answers = asked.map((need) => ({ type: 'need' as const, need, answer: confirms(product, need) }))
  // The "good to know" note often holds the reason for a no, so it goes with every answer that isn't a yes.
  if (answers.some(({ answer }) => answer !== true) && !others.includes('catch')) others.push('catch')
  return [...answers, ...specs.map((topic): Fact => ({ type: 'spec', topic })), ...others.map((type): Fact => ({ type }))]
}

/** "iPhone 15" names an iPhone; it doesn't ask whether it works with one. */
function isDeviceItself(product: Product, need: Need & { type: 'platform' }): boolean {
  const isDevice =
    product.category === 'phones' ||
    getKind(product) === 'console' ||
    (product.category === 'laptops' && need.platform === 'macos')
  return isDevice && meets(product, need) === true
}

/** Search may treat a phone as "not Mac"; that doesn't mean the two won't work together. */
function confirms(product: Product, need: Need): boolean | undefined {
  const answer = meets(product, need)
  if (need.type !== 'platform' || answer) return answer
  const isOwnSystem = product.category === 'laptops' && (need.platform === 'windows' || need.platform === 'macos')
  const isDevice = product.category === 'phones' || product.category === 'laptops'
  return isDevice && !isOwnSystem ? undefined : answer
}

/** Products the question names, in the order it names them. */
function namedIn(text: string, products: Product[], known: Set<string>, devicesToo: boolean): Product[] {
  const found = new Set<Product>()
  for (const part of [text, ...text.split(between)]) {
    const { needs } = readQuery(part, known)
    const naming = needs.filter(({ type }) => type === 'words' || type === 'brand')
    const identifying = needs.filter(({ type }) => ['words', 'brand', 'platform', 'category', 'kind'].includes(type))
    // The name alone, then with "phone" or "iPhone" to settle "15".
    for (const group of [naming, identifying]) {
      if (!group.some(({ type }) => type === 'words' || (devicesToo && type === 'platform'))) continue
      const matches = products.filter((product) => group.every((need) => meets(product, need)))
      if (matches.length === 1) {
        found.add(matches[0]!)
        break
      }
    }
  }
  return [...found]
}

function withViewed(named: Product[], viewed: Product[]): Product[] {
  return named.length > 1 ? named : [...new Set([...viewed.slice(0, 1), ...named])]
}

/** The products an answer put forward. */
function answered(answer: Answer | undefined): Product[] {
  if (answer?.type === 'picks') {
    return [...answer.matches, ...answer.close.map(({ product }) => product)].slice(0, MAX_COMPARED)
  }
  if (answer?.type === 'compare') return answer.products
  if (answer?.type === 'others') return [answer.product, ...answer.others].slice(0, MAX_COMPARED)
  return []
}
