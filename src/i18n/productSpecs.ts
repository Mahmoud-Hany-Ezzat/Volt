import type { SpecTopic } from '@/data/advisor'
import { getKind } from '@/data/catalog'
import type { Port, PortType, Product, Resolution, WirelessStandard } from '@/data/types'
import type { Translate } from './locale'
import type { StringKey } from './strings'

export interface SpecRow {
  label: StringKey
  value: string
}

/** Label, value, and whether it is one of the few that decide between products. */
type Row = [label: StringKey, value: string | undefined, key?: boolean]

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

/** The few specs that decide between products in a category. */
export function keySpecs(product: Product, t: Translate): SpecRow[] {
  return known(specRows(product, t).filter(([, , key]) => key))
}

/** Every spec we could confirm. */
export function allSpecs(product: Product, t: Translate): SpecRow[] {
  return known(specRows(product, t))
}

export interface CompareRow {
  label: string
  /** One cell per product. An empty cell means unknown or not applicable. */
  cells: string[][]
}

/** Every spec and connection that at least one of the products has, side by side. */
export function compareSpecs(products: Product[], t: Translate): CompareRow[] {
  const columns = products.map((product) => {
    const { worksWith, notCompatibleWith, ports, rows } = connections(product, t)
    const column = new Map<StringKey, string[]>()
    // Rows without a value stay in, so the order is the same whichever product comes first.
    for (const [label, value] of specRows(product, t)) column.set(label, value ? [value] : [])
    column.set('product.worksWith', worksWith)
    column.set('product.notCompatible', notCompatibleWith)
    column.set('product.ports', ports)
    for (const { label, value } of rows) column.set(label, [value])
    return column
  })
  const labels = [...new Set(columns.flatMap((column) => [...column.keys()]))]
  return labels
    .map((label) => ({ label: t(label), cells: columns.map((column) => column.get(label) ?? []) }))
    .filter(({ cells }) => cells.some((values) => values.length > 0))
}

/** Drops rows with no value: an unknown spec is left out, never shown as "no". */
function known(rows: Row[]): SpecRow[] {
  return rows.flatMap(([label, value]) => (value ? [{ label, value }] : []))
}

/** Which of the product page's lists answer a question about a topic. */
const topicLabels: Record<SpecTopic, StringKey[]> = {
  battery: ['spec.battery', 'spec.batteryAnc', 'spec.batteryCase', 'spec.capacity'],
  camera: ['spec.camera', 'spec.frontCamera'],
  charging: ['spec.power', 'spec.charging', 'spec.wirelessCharging'],
  memory: ['spec.ram', 'spec.ramUpgradable'],
  network: ['spec.network'],
  ports: ['product.ports'],
  processor: ['spec.cpu', 'spec.gpu', 'spec.gpuMemory'],
  screen: ['spec.screen', 'spec.panel', 'spec.resolution', 'spec.refresh', 'spec.vrr'],
  sound: ['spec.anc', 'spec.codecs', 'spec.soundPower'],
  storage: ['spec.storage', 'spec.memoryCard'],
  weight: ['spec.weight', 'spec.weightNoStand', 'spec.weightBud'],
}

/** The specs about one topic, and the section of the product page that lists them. */
export function topicSpecs(product: Product, topic: SpecTopic, t: Translate) {
  const { ports, rows } = connections(product, t)
  const connected = [...rows, ...ports.map((value): SpecRow => ({ label: 'product.ports', value }))]
  const isAbout = ({ label }: SpecRow) => topicLabels[topic].includes(label)
  const specs = allSpecs(product, t).filter(isAbout)
  const links = connected.filter(isAbout)
  return { rows: [...specs, ...links], section: specs.length > 0 ? ('specs' as const) : ('connections' as const) }
}

function specRows(product: Product, t: Translate): Row[] {
  const { unit, storage, hours, weight, yesNo } = formatters(t)
  const productKind = getKind(product)
  const kind = productKind && t(`kind.${productKind}`)

  switch (product.category) {
    case 'phones': {
      const s = product.specs
      return [
        ['spec.screen', unit('unit.inches', s.displayInches), true],
        ['spec.resolution', resolution(s.resolution)],
        ['spec.refresh', unit('unit.hz', s.refreshHz)],
        ['spec.cpu', s.chip],
        ['spec.ram', unit('unit.gb', s.ramGb)],
        ['spec.storage', storage(s.storageGb), true],
        ['spec.memoryCard', yesNo(s.expandableStorage)],
        ['spec.camera', unit('unit.mp', s.mainCameraMp), true],
        ['spec.frontCamera', unit('unit.mp', s.frontCameraMp)],
        ['spec.battery', unit('unit.mah', s.batteryMah), true],
        ['spec.network', s.network, true],
        ['spec.ingress', s.ingressRating],
        ['spec.weight', weight(s.weightG)],
      ]
    }
    case 'laptops': {
      const s = product.specs
      const discrete = s.graphics === 'discrete'
      return [
        ['spec.screen', unit('unit.inches', s.displayInches), true],
        ['spec.resolution', resolution(s.resolution)],
        ['spec.refresh', unit('unit.hz', s.refreshHz)],
        ['spec.cpu', s.cpu, true],
        ['spec.gpu', s.gpu ?? (discrete ? undefined : t('spec.integrated')), discrete],
        ['spec.gpuMemory', unit('unit.gb', s.gpuMemoryGb)],
        ['spec.ram', unit('unit.gb', s.ramGb), true],
        ['spec.ramUpgradable', yesNo(s.ramUpgradable)],
        ['spec.storage', storage(s.storageGb), true],
        ['spec.battery', unit('unit.wh', s.batteryWh)],
        ['spec.os', s.os && { freedos: t('spec.freedos'), macos: 'macOS', windows: 'Windows' }[s.os]],
        ['spec.weight', weight(s.weightG), true],
      ]
    }
    case 'tvs': {
      const s = product.specs
      return [
        ['spec.screen', unit('unit.inches', s.displayInches), true],
        ['spec.panel', s.panel, true],
        ['spec.resolution', resolution(s.resolution)],
        ['spec.refresh', unit('unit.hz', s.refreshHz), true],
        ['spec.vrr', unit('unit.hz', s.maxVariableRefreshHz)],
        ['spec.smart', s.smartPlatform, true],
        ['spec.weightNoStand', weight(s.weightG)],
      ]
    }
    case 'audio': {
      const s = product.specs
      const ancOnly = s.batteryHours === undefined
      return [
        ['spec.kind', kind, true],
        ['spec.battery', hours(s.batteryHours), true],
        ['spec.batteryAnc', hours(s.batteryHoursAncOn), ancOnly],
        ['spec.batteryCase', hours(s.batteryHoursWithCase)],
        ['spec.anc', yesNo(s.noiseCancelling), true],
        ['spec.ingress', s.ingressRating, true],
        ['spec.codecs', s.codecs?.join(', ')],
        ['spec.multipoint', yesNo(s.multipoint)],
        ['spec.soundPower', unit('unit.watts', s.outputWatts)],
        [s.form === 'earbuds' ? 'spec.weightBud' : 'spec.weight', weight(s.weightG)],
      ]
    }
    case 'gaming': {
      const s = product.specs
      const connections = { '2.4ghz': t('spec.receiver'), bluetooth: t('spec.bluetooth'), wired: t('spec.wired') }
      return [
        ['spec.kind', kind, true],
        ['spec.connection', s.connection?.map((name) => connections[name]).join(t('list.comma'))],
        ['spec.screen', unit('unit.inches', s.displayInches)],
        ['spec.maxOutput', s.maxOutputHeight ? `${s.maxOutputHeight}p` : undefined],
        ['spec.maxFps', unit('unit.fps', s.maxFps)],
        ['spec.storage', storage(s.storageGb), true],
        ['spec.discs', yesNo(s.discDrive), true],
        ['spec.battery', hours(s.batteryHours), true],
        ['spec.dpi', unit('unit.dpi', s.maxDpi), true],
        ['spec.weight', weight(s.weightG), s.kind !== 'console'],
      ]
    }
    case 'accessories': {
      const s = product.specs
      return [
        ['spec.kind', kind, true],
        ['spec.power', unit('unit.watts', s.outputWatts), true],
        ['spec.capacity', unit('unit.mah', s.capacityMah), true],
        ['spec.storage', storage(s.storageGb), true],
        ['spec.readSpeed', unit('unit.mbps', s.readMbPerSecond), true],
        ['spec.writeSpeed', unit('unit.mbps', s.writeMbPerSecond)],
        ['spec.dpi', unit('unit.dpi', s.maxDpi), true],
        ['spec.battery', unit('unit.days', s.batteryDays), true],
        ['spec.weight', weight(s.weightG)],
      ]
    }
  }
}

const portNames: Record<Exclude<PortType, 'audio-3.5mm'>, string> = {
  ethernet: 'Ethernet',
  hdmi: 'HDMI',
  lightning: 'Lightning',
  'magsafe-3': 'MagSafe 3',
  microsd: 'microSD',
  sd: 'SD',
  'usb-a': 'USB-A',
  'usb-c': 'USB-C',
}

export const platformNames = {
  android: 'Android',
  chromeos: 'ChromeOS',
  ios: 'iPhone',
  macos: 'Mac',
  'nintendo-switch': 'Nintendo Switch',
  ps5: 'PlayStation 5',
  windows: 'Windows',
  'xbox-series': 'Xbox Series X|S',
}

const wirelessNames: Record<WirelessStandard, string> = { magsafe: 'MagSafe', qi: 'Qi', qi2: 'Qi2' }

export interface Connections {
  worksWith: string[]
  notCompatibleWith: string[]
  ports: string[]
  rows: SpecRow[]
}

/** What the product plugs into, pairs with and charges from. */
export function connections({ category, specs, compatibility }: Product, t: Translate): Connections {
  const { ports = [], bluetooth, charging, worksWith = [], notCompatibleWith = [] } = compatibility
  const upTo = (watts: number | undefined) => (watts ? [t('spec.upToWatts', { n: watts })] : [])
  const portName = (type: PortType) => (type === 'audio-3.5mm' ? t('port.audio') : ltr(portNames[type]))

  const describePort = ({ type, count, version, videoOut, maxOutputWatts }: Port) =>
    [
      type === 'audio-3.5mm'
        ? `${count} × ${t('port.audio')}`
        : ltr(`${count} × ${portNames[type]}${version ? ` (${version})` : ''}`),
      // Everyone knows HDMI carries video; on USB-C it varies.
      ...(videoOut && type !== 'hdmi' ? [t('port.videoOut')] : []),
      ...upTo(maxOutputWatts),
    ].join(t('list.comma'))

  const wireless = charging?.wireless
  // A console "works with" itself, which tells nobody anything.
  const isConsole = category === 'gaming' && specs.kind === 'console'
  return {
    worksWith: isConsole ? [] : worksWith.map((platform) => platformNames[platform]),
    notCompatibleWith: notCompatibleWith.map((platform) => platformNames[platform]),
    ports: ports.map(describePort),
    rows: known([
      ['spec.charging', charging && [...charging.connectors.map(portName), ...upTo(charging.maxWatts)].join(t('list.comma'))],
      [
        'spec.wirelessCharging',
        wireless &&
          [...wireless.standards.map((name) => ltr(wirelessNames[name])), ...upTo(wireless.maxWatts)].join(t('list.comma')),
      ],
      ['spec.bluetooth', bluetooth],
    ]),
  }
}

/** Keeps "2 × USB-C (3.2)" in order inside an Arabic sentence. */
function ltr(text: string): string {
  return `\u2066${text}\u2069`
}

function resolution({ width, height }: Resolution): string {
  // Largest side first, as people say it: 2340 × 1080 for a phone.
  const pixels = ltr(`${Math.max(width, height)} × ${Math.min(width, height)}`)
  return width === 3840 && height === 2160 ? ltr(`4K (${pixels})`) : pixels
}

export function formatters(t: Translate) {
  const unit = (key: StringKey, n: number | undefined) =>
    n === undefined ? undefined : t(key, { n: number.format(n) })
  return {
    unit,
    storage: (gb: number | undefined) =>
      gb !== undefined && gb >= 1000 ? unit('unit.tb', gb / 1000) : unit('unit.gb', gb),
    // Arabic counts 3 to 10 with the plural noun and larger numbers with the singular.
    hours: (n: number | undefined) =>
      unit(n !== undefined && n >= 3 && n <= 10 ? 'unit.hoursFew' : 'unit.hours', n),
    weight: (grams: number | undefined) =>
      grams !== undefined && grams >= 1000 ? unit('unit.kg', grams / 1000) : unit('unit.grams', grams),
    yesNo: (value: boolean | undefined) =>
      value === undefined ? undefined : t(value ? 'spec.yes' : 'spec.no'),
  }
}
