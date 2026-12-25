/**
 * Search in plain words, in Arabic or English. It reads the query with word lists, not AI:
 * the backend will replace the inside of `search` and keep what it returns.
 *
 * Words it could not use come back in `ignored`, so the page can say so instead of guessing.
 */
import { getKind, getRating, listProducts, type ProductKind } from './catalog.ts'
import type { CategorySlug, Platform, Product, UseCase } from './types.ts'

export type Feature = '4k' | 'anc' | 'bluetooth' | 'light' | 'water' | 'wireless' | 'wireless-charging'
export type Measure = 'inches' | 'ram' | 'storage' | 'hz' | 'watts' | 'mah' | 'mp' | 'kg'

/** One thing the shopper asked for. The id goes in the URL when they remove it. */
export type Need = { id: string; /** Read from a device name or "screen", not stated: "iPhone" implies a phone. */ implied?: true } & (
  | { type: 'category'; categories: CategorySlug[] }
  | { type: 'kind'; kinds: ProductKind[] }
  | { type: 'brand'; brands: string[] }
  | { type: 'platform'; platform: Platform }
  | { type: 'price'; min?: number; max?: number }
  | { type: 'use'; useCase: UseCase }
  | { type: 'feature'; feature: Feature }
  | { type: 'measure'; measure: Measure; op: 'about' | 'max' | 'min'; value: number }
  /** Part of a product's name or specs, such as "galaxy s24". */
  | { type: 'words'; words: string[]; text: string }
  /** Hides nothing; puts the lowest price first. */
  | { type: 'cheap' }
)

export interface SearchResult {
  needs: Need[]
  /** Products that meet every need, best first. */
  matches: Product[]
  /**
   * When there are few matches: in-stock products that miss one need. If all cost too much, the cheapest.
   * `isKnown` is false when the catalogue doesn't say, rather than says no.
   */
  close: { product: Product; missing: Need; isKnown: boolean }[]
  /** Words that had no effect on the results, as the shopper typed them. */
  ignored: string[]
}

/** Close products are only worth showing when the shopper has little to choose from. */
const ENOUGH = 3
/** How far over budget a product can be and still be worth mentioning. */
const OVER_BUDGET = 1.15

/** `removed` holds the ids of needs the shopper took off. */
export async function search(query: string, removed: string[] = []): Promise<SearchResult> {
  const products = await listProducts()
  const keywords = new Map(products.map((product) => [product, keywordsOf(product)]))
  const { needs: all, ignored } = readQuery(query, everyKeyword(products))
  const needs = all.filter(({ id }) => !removed.includes(id))
  if (needs.length === 0) return { needs, matches: [], close: [], ignored }

  const missingFrom = (product: Product) => needs.filter((need) => !meets(product, need, keywords.get(product)))
  const byRank = rank(needs.some(({ type }) => type === 'cheap'))
  const matches = products.filter((product) => missingFrom(product).length === 0).sort(byRank)
  if (matches.length >= ENOUGH) return { needs, matches, close: [], ignored }

  const hasType = needs.some(({ type }) => type === 'category' || type === 'kind')
  const missingOne = products.flatMap((product) => {
    const [missing, ...others] = missingFrom(product)
    return missing && others.length === 0 && product.offer.stock > 0 ? [{ product, missing, isKnown: meets(product, missing) === false }] : []
  })
  const close = missingOne
    .filter(({ product, missing }) => isClose(product, missing, hasType))
    .sort((a, b) => byRank(a.product, b.product))
    .slice(0, ENOUGH)
  if (matches.length === 0 && close.length === 0) {
    // The budget is too low for all of them: show the cheapest, so the shopper knows where prices start.
    const cheapest = missingOne
      .filter(({ product, missing }) => missing.type === 'price' && product.offer.priceEgp > (missing.max ?? Infinity))
      .sort((a, b) => a.product.offer.priceEgp - b.product.offer.priceEgp)
    close.push(...cheapest.slice(0, 1))
  }
  return { needs, matches, close, ignored }
}

/** Every word the catalogue knows, which tells a product name from a word we can't use. */
export function everyKeyword(products: Product[]): Set<string> {
  return new Set(products.flatMap((product) => [...keywordsOf(product)]))
}

/** In stock first, then the best rated, then the cheaper. Never by margin. */
function rank(cheapestFirst: boolean) {
  const rating = (product: Product) => getRating(product)?.average ?? 0
  return (a: Product, b: Product) =>
    Number(a.offer.stock === 0) - Number(b.offer.stock === 0) ||
    (cheapestFirst ? 0 : rating(b) - rating(a)) ||
    a.offer.priceEgp - b.offer.priceEgp
}

function isClose(product: Product, missing: Need, hasType: boolean): boolean {
  if (missing.type === 'category' || missing.type === 'kind') return false
  if (missing.type === 'price') {
    return missing.max !== undefined && product.offer.priceEgp > missing.max && product.offer.priceEgp <= missing.max * OVER_BUDGET
  }
  // Without knowing the type of product, "misses one need" would let in anything.
  return hasType
}

/** Whether the product meets the need. `undefined` when the catalogue doesn't say. */
export function meets(product: Product, need: Need, keywords = keywordsOf(product)): boolean | undefined {
  switch (need.type) {
    case 'category':
      return need.categories.includes(product.category)
    case 'kind': {
      const kind = getKind(product)
      return kind !== undefined && need.kinds.includes(kind)
    }
    case 'brand':
      return need.brands.includes(product.brand)
    case 'platform':
      return worksWith(product, need.platform)
    case 'price':
      return product.offer.priceEgp >= (need.min ?? 0) && product.offer.priceEgp <= (need.max ?? Infinity)
    case 'use':
      return product.useCases.includes(need.useCase)
    case 'feature':
      return hasFeature(product, need.feature)
    case 'measure': {
      const value = measureOf(product, need.measure)
      if (value === undefined) return undefined
      if (need.op === 'about') return Math.abs(value - need.value) < 1
      return need.op === 'max' ? value <= need.value : value >= need.value
    }
    case 'words':
      return need.words.every((word) => hasWord(keywords, word))
    case 'cheap':
      return true
  }
}

function worksWith(product: Product, platform: Platform): boolean | undefined {
  if (product.category === 'phones') return platform === (product.brand === 'Apple' ? 'ios' : 'android')
  if (product.category === 'laptops') return product.specs.os && product.specs.os === platform
  const { worksWith = [], notCompatibleWith = [] } = product.compatibility
  if (worksWith.includes(platform)) return true
  return notCompatibleWith.includes(platform) || getKind(product) === 'console' ? false : undefined
}

function hasFeature(product: Product, feature: Feature): boolean | undefined {
  const { specs, compatibility } = product
  switch (feature) {
    case '4k':
      return 'resolution' in specs ? specs.resolution.width === 3840 : undefined
    case 'anc':
      return 'noiseCancelling' in specs ? specs.noiseCancelling : undefined
    case 'bluetooth':
      return compatibility.bluetooth || ('connection' in specs && specs.connection?.includes('bluetooth')) ? true : undefined
    case 'light':
      return specs.weightG === undefined ? undefined : specs.weightG < 1500
    case 'water':
      return 'ingressRating' in specs && specs.ingressRating ? true : undefined
    case 'wireless':
      if ('connection' in specs && specs.connection) return specs.connection.some((name) => name !== 'wired')
      return compatibility.bluetooth || 'batteryDays' in specs ? true : undefined
    case 'wireless-charging':
      return compatibility.charging?.wireless ? true : undefined
  }
}

function measureOf({ category, specs }: Product, measure: Measure): number | undefined {
  const values: Partial<Record<string, unknown>> = { ...specs }
  const read = (name: string) => (typeof values[name] === 'number' ? values[name] : undefined)
  switch (measure) {
    case 'inches':
      return read('displayInches')
    case 'ram':
      return read('ramGb')
    case 'storage':
      return read('storageGb')
    case 'hz':
      return read('maxVariableRefreshHz') ?? read('refreshHz')
    case 'watts':
      // A speaker's watts are loudness, not charging power.
      return category === 'accessories' ? read('outputWatts') : undefined
    case 'mah':
      return read('capacityMah') ?? read('batteryMah')
    case 'mp':
      return read('mainCameraMp')
    case 'kg': {
      const grams = read('weightG')
      return grams === undefined ? undefined : grams / 1000
    }
  }
}

// Reading the query. Word lists are regular expressions over the text `normalize` returns:
// lower case, Western digits, and one form for Arabic letters people type in several ways.

/** "Not more than" is a limit, so it is turned around before anything else reads it. */
const NO = "(?<![\\p{L}\\p{N}])(?:no|not|(?:does|do)(?:n't| not) cost|مش|مايكونش|مايزيدش) "

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/’/g, "'")
    .replace(/٫/g, '.')
    .replace(/(\d)[,٬](?=\d{3}(?!\d))/g, '$1')
    .replace(/usb[\s-]?c(?![\p{L}\p{N}])|type[\s-]?c(?![\p{L}\p{N}])|تايب سي/gu, 'usbc')
    // "ب20000" is "for 20000".
    .replace(/(?<!\p{L})([بل])(?=\d)/gu, '$1 ')
    .replace(new RegExp(`(?:${NO})(?:more than|over|above|اكتر من|اكثر من|فوق)(?=\\s)`, 'gu'), 'under')
    .replace(new RegExp(`(?:${NO})(?:less than|under|below|اقل من|تحت)(?=\\s)`, 'gu'), 'over')
}

const START = '(?<![\\p{L}\\p{N}.])'
const END = '(?![\\p{L}\\p{N}])'
/** Arabic joins "and", "the", "for" and "with" to the start of a word. */
const JOINED = '(?:و|ف)?(?:ال|لل|بال|ب|ل)?'

export const words = (list: string) => new RegExp(`${START}${JOINED}(?:${list})${END}`, 'gu')

const categoryWords: [CategorySlug, RegExp][] = [
  ['phones', words('(?:mobile |cell |smart ?)?phones?|mobiles?|موبايل(?:ات)?|تليفون(?:ات)?|تلفون(?:ات)?|هاتف|هواتف')],
  ['laptops', words('laptops?|notebooks?|لاب ?توب(?:ات)?')],
  ['tvs', words('(?:smart )?tvs?|televisions?|تلي?فزيون(?:ات)?')],
  ['audio', words('audio|صوتيات')],
  ['accessories', words('accessor(?:y|ies)|اكسسوار(?:ات)?')],
]

/** "شاشة" is how people ask for a TV, but also a part of a phone or a laptop. */
const screenWords = words('screens?|monitors?|شاش(?:ه|ات|ته|تها)')

const headphones: ProductKind[] = ['earbuds', 'on-ear', 'over-ear', 'headset']

/** Longer names first: "wireless charger" before "charger". */
const kindWords: [ProductKind[], RegExp][] = [
  [['wireless-charger'], words('(?:wireless|magsafe) chargers?|شاحن (?:لاسلكي|وايرلس)')],
  [['charger', 'wireless-charger'], words('chargers?|شاحن|شواحن')],
  [['power-bank'], words('power ?banks?|باور ?بانك')],
  [['hub'], words('hubs?|هاب')],
  [['storage'], words('(?:portable |external )?(?:ssds?|hdds?|hard (?:drives?|disks?)|drives?)|هارد(?: محمول| خارجي)?')],
  [['mouse'], words('mouse|mice|ماوس')],
  [['controller'], words('controllers?|gamepads?|دراع|دراعات')],
  [['console'], words('consoles?|جهاز العاب')],
  [['speaker'], words('speakers?|سبيكر|مكبر صوت|سماعه محموله')],
  [['headset'], words('headsets?|سماعه بمايك')],
  [['earbuds'], words('earbuds?|ear buds|earphones?|buds|سماع(?:ه|ات) اذن')],
  [['over-ear'], words('over-?\\s?ear(?: headphones?)?|سماعه فوق الودن')],
  [['on-ear'], words('on-ear(?: headphones?)?|سماعه علي الودن')],
  [headphones, words('headphones?|سماع(?:ه|ات)|هيدفون')],
]

/** A device name is the thing wanted ("iPhone 15") or what it must work with ("charger for iPhone"). */
const deviceWords: [Platform, { category: CategorySlug } | { kind: ProductKind }, RegExp][] = [
  ['ios', { category: 'phones' }, words('iphones?|اي ?فون')],
  ['android', { category: 'phones' }, words('android|اندرويد')],
  ['macos', { category: 'laptops' }, words('mac ?books?|macs?|ماك ?بوك|ماك')],
  ['windows', { category: 'laptops' }, words('windows|ويندوز')],
  ['ps5', { kind: 'console' }, words('ps ?5|playstation(?: 5)?|play station(?: 5)?|بلاي ?ستيشن(?: 5)?')],
  ['xbox-series', { kind: 'console' }, words('xbox(?: series)?|اكس ?بوكس(?: سيريس)?')],
  ['nintendo-switch', { kind: 'console' }, words('nintendo(?: switch)?|نينتندو(?: سويتش)?')],
]

/** Product lines that only exist on phones here. Their names stay in the query. */
const phoneLines = words('galaxy [asz]\\d+|جالاكسي [asz]\\d+|redmi|ريدمي')

const brandWords: [string, RegExp][] = [
  ['Acer', words('acer|ايسر')],
  ['Anker', words('anker|انكر')],
  ['Apple', words('apple|ابل')],
  ['ASUS', words('asus|اسوس')],
  ['Hisense', words('hisense|هايسنس')],
  ['HP', words('hp|اتش بي')],
  ['HyperX', words('hyper ?x|هايبر ?اكس')],
  ['JBL', words('jbl|جي بي ال')],
  ['Lenovo', words('lenovo|لينوفو')],
  ['LG', words('lg|ال جي')],
  ['Logitech', words('logitech|لوجيتك')],
  ['Microsoft', words('microsoft|مايكروسوفت')],
  // "Nothing" is also an everyday word.
  ['Nothing', words('nothing(?= phone)|ناثينج')],
  ['Samsung', words('samsung|سامسونج')],
  ['Sony', words('sony|سوني')],
  ['Soundcore', words('soundcore|ساوندكور')],
  ['TCL', words('tcl|تي سي ال')],
  ['Xiaomi', words('xiaomi|شاومي')],
]

const featureWords: [Feature, RegExp][] = [
  ['4k', words('4k|uhd')],
  ['anc', words('noise[ -]?cancell?ing|noise[ -]?cancellation|anc|عزل(?: (?:ال)?ضوضاء| (?:ال)?صوت)?')],
  ['wireless-charging', words('wireless charging|شحن لاسلكي|يشحن لاسلكي')],
  ['water', words('water ?-?(?:proof|resistant)|ضد (?:ال)?(?:ميه|مياه|ماء)|مقاوم(?:ه)? (?:لل|ال)(?:ميه|مياه|ماء)')],
  ['bluetooth', words('bluetooth|بلوتوث')],
  // "Wireless charger" is a type of product, read later.
  ['wireless', words('wireless(?! charger)|(?<!شاحن )(?:لاسلكي(?:ه)?|وايرلس)')],
  ['light', words('light(?:weight)?|خفيف(?:ه)?')],
]

const useWords: [UseCase, RegExp][] = [
  ['video-editing', words('(?:light )?(?:video |photo )?editing|مونتاج(?: خفيف)?')],
  ['football', words('football|soccer|match(?:es)?|ماتش(?:ات)?|كوره|مباري?ات|مباراه')],
  ['gaming', words('gaming|gamers?|games?|العاب|جيمنج|جيمز|لعب|ببجي|pubg|fortnite')],
  ['gym', words('gym|workouts?|exercise|running|sports?|جيم|رياضه|جري|تمرين')],
  ['movies', words('movies?|films?|(?<!xbox )series|netflix|فيلم|افلام|مسلسلات|نتفليكس')],
  ['music', words('music|songs?|موسيقي|مزيكا|اغاني')],
  ['photography', words('cameras?|photos?|photography|pictures?|selfies?|كامير\\p{L}*|تصوير|صور')],
  ['travel', words('travel(?:l?ing)?|trips?|سفر')],
  ['university', words('university|uni|college|students?|study(?:ing)?|school|جامعه|كليه|دراسه|مذاكره|طالب(?:ه)?|مدرسه')],
  ['work', words('work(?! with)|office|business|شغل|مكتب')],
  ['calls', words('calls?|meetings?|مكالمات|اجتماعات')],
  ['everyday', words('everyday(?: use)?|daily(?: use)?|(?:استخدام |استعمال )?(?:ال)?يومي')],
]

const cheapWords = words("not (?:too |very )?expensive|cheap(?:er|est)?|affordable|مش غالي(?:ه)?|رخيص(?:ه)?|ارخص|اقتصادي(?:ه)?")

/** Wishes against something. We can't filter by them yet, so they are set aside rather than read as a yes. */
const negations =
  /(?<![\p{L}\p{N}])(?:(?:do not|don't|dont) (?:want|like|need)|not|no|without|except|مش (?:عايز(?:ه)?|محتاج(?:ه)?|عاوز(?:ه)?)|من غير|بدون|ماعدا|غير|مش) (?:an? |ال(?= ))?[\p{L}\p{N}-]+/gu

const MAX_CUE =
  "under|below|less than|up to|max(?:imum)?|within|at most|cheaper than|budget(?: is| of)?|تحت|اقل من|لحد|لغايه|ارخص من|اصغر من|اخف من|(?:ب)?ميزاني(?:ه|تي)|معايا|مايعديش|بحد اقصي"
const MIN_CUE = 'over|above|more than|at least|from|bigger than|larger than|فوق|اكتر من|اكثر من|اعلي من|اكبر من|علي الاقل'
const ABOUT_CUE = 'around|about|roughly|حوالي|(?:في )?حدود'
const CUE = `(?:${START}(?:(?<max>${MAX_CUE})|(?<min>${MIN_CUE})|(?<about>${ABOUT_CUE}))\\s*)?`
const OR_MORE = '(?<more>\\s*(?:or (?:more|larger|bigger|above)|and up|او اكتر|او اكبر))?'
const NUMBER = '(?<n>\\d+(?:\\.\\d+)?)'
const GB = '(?:gb|جيجا(?:بايت)?)'

const measured = (unit: string) => new RegExp(`${CUE}${START}${NUMBER}[\\s-]*(?:${unit})${END}${OR_MORE}`, 'gu')

const measureWords: [Measure, RegExp][] = [
  ['ram', measured(`${GB}?\\s*(?:of )?(?:ram|memory|رام(?:ات)?)`)],
  ['ram', new RegExp(`${START}${JOINED}(?:ram|memory|رام)\\s*${NUMBER}\\s*${GB}?${END}${OR_MORE}`, 'gu')],
  ['storage', measured(GB)],
  ['inches', measured('inch(?:es)?|"|بوصه')],
  ['hz', measured('hz|هرتز')],
  ['watts', measured('w|watts?|وات')],
  ['mah', measured('mah|مي?ل?لي ?امبير')],
  ['mp', measured('mp|megapixels?|ميجا(?: ?بي?كسل)?')],
  ['kg', measured('kgs?|kilos?|كيلو(?:جرام)?')],
]
const terabytes = measured('tb|تيرا(?:بايت)?')

const THOUSAND = '(?:k|thousand|الف|الاف)'
const CURRENCY = '(?:\\s*(?:egp|le|pounds?|جنيه))'
const priceRange = new RegExp(
  `(?:${START}(?:between|from|من|بين)\\s*)?${START}(?<low>\\d+)\\s*(?<lowK>${THOUSAND})?${CURRENCY}?\\s*(?:-|to|and|لحد|الي|ل|و)\\s*(?<high>\\d+)\\s*(?<highK>${THOUSAND})?${CURRENCY}?${END}`,
  'gu',
)
const price = new RegExp(`${CUE}${START}${NUMBER}\\s*(?<k>${THOUSAND})?(?<currency>${CURRENCY})?${END}`, 'gu')

/** Words that carry no need of their own. */
const filler = new Set(
  normalize(
    `a an the i i'm im me my we you your it its is are be am to of in on at by as or and for with that this which what some any one
    want need looking look find show get buy please can could would should help best good great nice new something device product
    around about under over from up more less than have has having do does not price budget egp le use using used watch watching
    great-looking works working supports support
    انا عايز عايزه عاوز عاوزه محتاج محتاجه نفسي ابغي اريد ممكن لو سمحت حاجه جهاز منتج واحد واحده في من علي عن مع الي او و ب ل
    يكون تكون اللي هو هي ده دي كويس كويسه حلو حلوه احسن افضل جديد جديده جنيه سعر سعره بسعر ميزانيه ميزانيتي استخدام اشتري هات
    عندكم فيه فيها معاه معاها بتاع بتاعه بيشتغل يشتغل اتفرج يناسب مناسب مناسبه`,
  ).split(/\s+/),
)

/** Everything between a "with" and the end describes the product; it doesn't name another one. */
const withWords = words('with|has|having|فيه|فيها|معاه|معاها')

type NeedBody = Need extends infer N ? (N extends Need ? Omit<N, 'id'> : never) : never

export function readQuery(query: string, known: Set<string>): { needs: Need[]; ignored: string[] } {
  let text = normalize(query)
  const needs = new Map<string, Need>()
  const ignored: string[] = []
  const add = (id: string, need: NeedBody) => needs.set(id, { id, ...need } as Need)

  /** Uses up every match, leaving a bar so words around it don't join. Returning false leaves the text alone. */
  function take(pattern: RegExp, use: (groups: Record<string, string | undefined>, match: string, before: string) => boolean | void) {
    text = text.replace(pattern, (match: string, ...rest: unknown[]) => {
      const last = rest.at(-1)
      const groups = typeof last === 'object' && last !== null ? (last as Record<string, string | undefined>) : {}
      const offset = rest.find((value) => typeof value === 'number') as number
      return use(groups, match, text.slice(0, offset)) === false ? match : ' | '
    })
  }
  const isKnown = (word: string | undefined) => word !== undefined && !filler.has(word) && known.has(word)
  const lastWord = (before: string) => tokens(before).at(-1)

  take(cheapWords, () => void add('cheap', { type: 'cheap' }))
  take(negations, (_, match) => void ignored.push(match))

  // Uses before features, so "light editing" isn't read as a light laptop.
  const uses = new Set<UseCase>()
  for (const [useCase, pattern] of useWords) take(pattern, () => void uses.add(useCase))
  const features = new Set<Feature>()
  let lightWord = ''
  for (const [feature, pattern] of featureWords) {
    take(pattern, (_, match) => {
      features.add(feature)
      if (feature === 'light') lightWord = match
    })
  }

  const addMeasure = (measure: Measure, value: number, { max, min, about, more }: Record<string, string | undefined>) => {
    const usual = measure === 'inches' ? 'about' : measure === 'kg' ? 'max' : 'min'
    const op = max ? 'max' : min || more ? 'min' : about ? 'about' : usual
    add(measure, { type: 'measure', measure, op, value })
  }
  take(terabytes, (groups) => addMeasure('storage', Number(groups.n) * 1000, groups))
  for (const [measure, pattern] of measureWords) {
    take(pattern, (groups) => {
      const value = Number(groups.n)
      // "8GB" alone means memory; nobody sells 8GB of storage or 256GB of memory here.
      const isMemory = measure === 'ram' || measure === 'storage' ? value <= 36 : false
      addMeasure(measure === 'ram' || measure === 'storage' ? (isMemory ? 'ram' : 'storage') : measure, value, groups)
    })
  }

  take(priceRange, ({ low, lowK, high, highK }) => {
    const max = Number(high) * (highK ? 1000 : 1)
    const min = Number(low) * (lowK || (highK && Number(low) < 1000) ? 1000 : 1)
    if (min < 1000 || max <= min) return false
    add('price', { type: 'price', min, max })
  })
  take(price, ({ n, k, currency, max, min, about }, _, before) => {
    if (needs.has('price')) return false
    const hasCue = Boolean(max || min || about)
    // "RTX 4060" is a name, not a budget.
    const isBareAmount = Number(n) >= 1000 && !known.has(n!) && !isKnown(lastWord(before))
    if (!hasCue && !k && !currency && !isBareAmount) return false
    // Nothing costs under 100 pounds, so "under 20" means 20 thousand.
    const amount = Number(n) * (k || (hasCue && Number(n) <= 100) ? 1000 : 1)
    if (about) add('price', { type: 'price', min: Math.round(amount * 0.8), max: Math.round(amount * 1.1) })
    else if (min) add('price', { type: 'price', min: amount })
    else add('price', { type: 'price', max: amount })
  })

  const categories = new Set<CategorySlug>()
  const categoryNames: string[] = []
  const describedFrom = text.search(withWords)
  const isDescribed = describedFrom > 0 && categoryWords.some(([, pattern]) => text.slice(0, describedFrom).search(pattern) >= 0)
  const kinds = new Set<ProductKind>()
  if (text.search(phoneLines) >= 0) categories.add('phones')
  // In "a laptop with good speakers" the laptop is the product, so look for types in the first half only.
  const described = isDescribed ? text.slice(describedFrom) : ''
  if (isDescribed) text = text.slice(0, describedFrom)
  for (const [names, pattern] of kindWords) take(pattern, () => names.forEach((name) => kinds.add(name)))
  text += described
  for (const [category, pattern] of categoryWords) {
    take(pattern, (_, match) => {
      categories.add(category)
      categoryNames.push(match)
    })
  }
  // "Laptop 512GB SSD" is a laptop.
  if (categories.size > 0) kinds.delete('storage')

  const platforms = new Map<Platform, { category: CategorySlug } | { kind: ProductKind }>()
  for (const [platform, thing, pattern] of deviceWords) take(pattern, () => void platforms.set(platform, thing))
  const isImplied = kinds.size === 0 && categories.size === 0
  if (isImplied) {
    for (const thing of platforms.values()) {
      if ('kind' in thing) kinds.add(thing.kind)
      else categories.add(thing.category)
    }
  }

  let screenWord = ''
  take(screenWords, (_, match) => void (screenWord = match))
  if (screenWord) {
    if (kinds.size === 0 && categories.size === 0) categories.add('tvs')
    else if (!needs.has('inches') && !needs.has('hz')) ignored.push(screenWord)
  }

  const implied = isImplied ? { implied: true as const } : {}
  if (kinds.size > 0) {
    add('kind', { type: 'kind', kinds: [...kinds], ...implied })
    // "Laptop charger": the charger is the product, and we can't check it against "laptop".
    ignored.push(...categoryNames)
  } else if (categories.size > 0) {
    add('category', { type: 'category', categories: [...categories], ...implied })
  }

  const brands = new Set<string>()
  for (const [brand, pattern] of brandWords) take(pattern, () => void brands.add(brand))
  if (brands.size > 0) add('brand', { type: 'brand', brands: [...brands] })
  for (const platform of platforms.keys()) add(`platform:${platform}`, { type: 'platform', platform })
  for (const useCase of uses) add(`use:${useCase}`, { type: 'use', useCase })
  for (const feature of features) {
    // Only laptops are heavy enough for "light" to tell them apart.
    if (feature === 'light' && !categories.has('laptops')) ignored.push(lightWord)
    else add(`feature:${feature}`, { type: 'feature', feature })
  }

  const names: string[] = []
  let previous: string | undefined
  for (const word of tokens(text, true)) {
    const bare = isKnown(word) ? word : word.replace(new RegExp(`^${JOINED}(?=\\p{Script=Arabic}{2})`, 'u'), '')
    const followsName = previous === '|' || isKnown(previous)
    // A lone number or letter is a model only next to a name: "iPhone 17", "Xbox Series X".
    const isModel = /^(?:\d+|[a-z])$/.test(word) ? followsName : /\d/.test(word) && word.length > 1
    if (word !== '|' && !filler.has(word) && !filler.has(bare)) {
      if (isModel || (!/^\d+$/.test(word) && isKnown(bare))) names.push(isModel ? word : bare)
      else if (word.length > 1 || /\d/.test(word)) ignored.push(word)
    }
    previous = word
  }
  if (names.length > 0) {
    const typed = names.map((name) => (name === 'usbc' ? 'USB-C' : asTyped(name, query)))
    add('words', { type: 'words', words: names, text: typed.join(' ') })
  }

  return { needs: inReadingOrder([...needs.values()]), ignored: [...new Set(ignored.map((word) => asTyped(word.trim(), query)))] }
}

const readingOrder: Need['type'][] = ['category', 'kind', 'brand', 'words', 'platform', 'use', 'feature', 'measure', 'price', 'cheap']

/** What it is, then what it's for, then the money. */
function inReadingOrder(needs: Need[]): Need[] {
  return needs.sort((a, b) => readingOrder.indexOf(a.type) - readingOrder.indexOf(b.type))
}

/** Gives a word back with the letters the shopper used. */
function asTyped(word: string, query: string): string {
  const typed = query.split(/[\s,،؛;؟?!.()]+/).filter(Boolean)
  const length = word.split(' ').length
  for (let start = 0; start + length <= typed.length; start++) {
    const phrase = typed.slice(start, start + length).join(' ')
    if (normalize(phrase) === word) return phrase
  }
  return word
}

function tokens(text: string, keepBars = false): string[] {
  return text.match(keepBars ? /[\p{L}\p{N}']+|\|/gu : /[\p{L}\p{N}']+/gu) ?? []
}

/** Words shared by so many specs that they say nothing about one product. */
const commonWords = ['core', 'gen', 'graphics', 'laptop', 'phone', 'case', 'ports', 'series', 'disc', 'intel']

/** Every word someone could use to name this product, in both languages. */
function keywordsOf(product: Product): Set<string> {
  const { name, brand, slug, specs, compatibility } = product
  const values = Object.entries(specs).flatMap(([key, value]) =>
    ['chip', 'cpu', 'gpu', 'network', 'panel', 'smartPlatform'].includes(key) ? String(value) : [],
  )
  const ports = [...(compatibility.ports ?? []).map(({ type }) => type), ...(compatibility.charging?.connectors ?? [])]
  const found = new Set(tokens(normalize([name.ar, name.en, brand, slug, ...values, ...ports].join(' '))))
  for (const word of commonWords) found.delete(word)
  return found
}

/** Model numbers match inside a longer one ("xm5" in "1000xm5"); plain words and numbers match whole. */
function hasWord(keywords: Set<string>, word: string): boolean {
  if (keywords.has(word)) return true
  const isPartOfModel = /\d/.test(word) && /\p{L}/u.test(word) && word.length >= 3
  return isPartOfModel && [...keywords].some((keyword) => keyword.includes(word))
}
