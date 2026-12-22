import type { Locale } from '../i18n/strings.ts'

/**
 * The shape of a product. Pages, search and the AI advisor all read this.
 *
 * Two rules keep the data honest:
 * - Specs are facts checked against the pages in `specSources`. A spec that could not
 *   be confirmed is left out, so `undefined` means "unknown", never "no".
 * - Prices, stock and reviews are invented for the demo and carry `isDemo: true`.
 */

export type Localized = Record<Locale, string>

export const categorySlugs = ['phones', 'laptops', 'tvs', 'audio', 'gaming', 'accessories'] as const
export type CategorySlug = (typeof categorySlugs)[number]

export type UseCase =
  | 'calls'
  | 'everyday'
  | 'football'
  | 'gaming'
  | 'gym'
  | 'movies'
  | 'music'
  | 'photography'
  | 'travel'
  | 'university'
  | 'video-editing'
  | 'work'

// Compatibility

export type PortType =
  | 'audio-3.5mm'
  | 'ethernet'
  | 'hdmi'
  | 'lightning'
  | 'magsafe-3'
  | 'microsd'
  | 'sd'
  | 'usb-a'
  | 'usb-c'

export interface Port {
  type: PortType
  count: number
  /** As the maker names it: "2.1" for HDMI, "3.2 Gen 2" or "Thunderbolt 4" for USB. */
  version?: string
  /** True when a screen can be connected through this port. */
  videoOut?: boolean
  /** For chargers, power banks and hubs: the most this port can give out. */
  maxOutputWatts?: number
}

export type Platform =
  | 'android'
  | 'chromeos'
  | 'ios'
  | 'macos'
  | 'nintendo-switch'
  | 'ps5'
  | 'windows'
  | 'xbox-series'

export type WirelessStandard = 'magsafe' | 'qi' | 'qi2'

export interface Compatibility {
  /** Left out when no source lists them. */
  ports?: Port[]
  /** Bluetooth version, e.g. "5.3". */
  bluetooth?: string
  /** How the product itself is charged. */
  charging?: {
    connectors: PortType[]
    maxWatts?: number
    wireless?: { standards: WirelessStandard[]; maxWatts?: number }
  }
  /** Platforms it is known to work with. A platform missing here is unknown, not excluded. */
  worksWith?: Platform[]
  /** Platforms the maker says it does not work with. */
  notCompatibleWith?: Platform[]
}

// Specs. Numbers stay numbers, with the unit in the field name, so they can be
// filtered, sorted and compared. Weight is in grams everywhere.

export interface Resolution {
  width: number
  height: number
}

export interface PhoneSpecs {
  displayInches: number
  resolution: Resolution
  refreshHz?: number
  chip: string
  /** Apple does not publish RAM for iPhones. */
  ramGb?: number
  storageGb: number
  expandableStorage: boolean
  mainCameraMp: number
  frontCameraMp?: number
  /** Apple does not publish mAh for iPhones. */
  batteryMah?: number
  /** Dust and water rating, e.g. "IP68". */
  ingressRating?: string
  network: '4G' | '5G'
  weightG: number
}

export interface LaptopSpecs {
  displayInches: number
  resolution: Resolution
  refreshHz?: number
  cpu: string
  graphics: 'discrete' | 'integrated'
  gpu?: string
  gpuMemoryGb?: number
  ramGb: number
  ramUpgradable?: boolean
  storageGb: number
  batteryWh?: number
  os?: 'freedos' | 'macos' | 'windows'
  weightG: number
}

export interface TvSpecs {
  displayInches: number
  panel: 'LED' | 'Mini-LED' | 'OLED' | 'QLED'
  resolution: Resolution
  /** The panel's own refresh rate. */
  refreshHz?: number
  /** The highest variable refresh rate, reached with a compatible console or PC. */
  maxVariableRefreshHz?: number
  smartPlatform: 'Google TV' | 'Tizen' | 'VIDAA' | 'webOS'
  /** Without the stand. */
  weightG?: number
}

export interface AudioSpecs {
  form: 'earbuds' | 'on-ear' | 'over-ear' | 'speaker'
  noiseCancelling: boolean
  /** The maker's longest figure for one charge, noise cancelling off where it has it. */
  batteryHours?: number
  batteryHoursAncOn?: number
  /** Earbuds plus a full charging case, on the same basis as the maker's headline figure. */
  batteryHoursWithCase?: number
  /** Bluetooth codecs we could confirm; there may be others. */
  codecs?: string[]
  multipoint?: boolean
  outputWatts?: number
  ingressRating?: string
  /** For earbuds, the weight of one bud. */
  weightG?: number
}

export interface GamingSpecs {
  kind: 'console' | 'controller' | 'headset' | 'mouse'
  connection?: ('2.4ghz' | 'bluetooth' | 'wired')[]
  storageGb?: number
  discDrive?: boolean
  displayInches?: number
  maxOutputHeight?: number
  maxFps?: number
  maxDpi?: number
  batteryHours?: number
  weightG?: number
}

export interface AccessorySpecs {
  kind: 'charger' | 'hub' | 'mouse' | 'power-bank' | 'storage' | 'wireless-charger'
  /** The most it can give out in total. */
  outputWatts?: number
  capacityMah?: number
  storageGb?: number
  readMbPerSecond?: number
  writeMbPerSecond?: number
  maxDpi?: number
  batteryDays?: number
  weightG?: number
}

export interface SpecsByCategory {
  phones: PhoneSpecs
  laptops: LaptopSpecs
  tvs: TvSpecs
  audio: AudioSpecs
  gaming: GamingSpecs
  accessories: AccessorySpecs
}

// Demo values

export interface Offer {
  priceEgp: number
  stock: number
  isDemo: boolean
}

export interface Review {
  rating: 1 | 2 | 3 | 4 | 5
  /** Reviews stay in the language they were written in. */
  lang: Locale
  text: string
  isDemo: boolean
}

// Products

interface ProductBase {
  /** Unique, used in the URL: /ar/p/<slug>. */
  slug: string
  brand: string
  name: Localized
  /** What it is and who it suits, in plain words. */
  description: Localized
  /** The catch a friend would mention before you pay. */
  goodToKnow: Localized
  useCases: UseCase[]
  compatibility: Compatibility
  /**
   * Path to a photo of this exact model that we have the right to use.
   * Until there is one, pages show a drawing of the product's type.
   */
  photo?: string
  /** Pages the specs were checked against. */
  specSources: string[]
  offer: Offer
  reviews: Review[]
}

export type ProductOf<C extends CategorySlug> = ProductBase & {
  category: C
  specs: SpecsByCategory[C]
}

/** Check `product.category` and TypeScript knows which specs it has. */
export type Product = { [C in CategorySlug]: ProductOf<C> }[CategorySlug]
