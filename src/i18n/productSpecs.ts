import { getKind } from '@/data/catalog'
import type { Product } from '@/data/types'
import type { Translate } from './locale'
import type { StringKey } from './strings'

export interface KeySpec {
  label: StringKey
  value: string
}

const number = new Intl.NumberFormat('en', { maximumFractionDigits: 2 })

/** The few specs that decide between products in a category. Unknown ones are skipped. */
export function keySpecs(product: Product, t: Translate): KeySpec[] {
  const unit = (key: StringKey, n: number | undefined) =>
    n === undefined ? undefined : t(key, { n: number.format(n) })
  const storage = (gb: number | undefined) =>
    gb !== undefined && gb >= 1000 ? unit('unit.tb', gb / 1000) : unit('unit.gb', gb)
  // Arabic counts 3 to 10 with the plural noun and larger numbers with the singular.
  const hours = (n: number | undefined) =>
    unit(n !== undefined && n >= 3 && n <= 10 ? 'unit.hoursFew' : 'unit.hours', n)
  const yesNo = (value: boolean | undefined) =>
    value === undefined ? undefined : t(value ? 'spec.yes' : 'spec.no')
  const productKind = getKind(product)
  const kind = productKind && t(`kind.${productKind}`)

  const rows: [StringKey, string | undefined][] = []
  switch (product.category) {
    case 'phones': {
      const s = product.specs
      rows.push(
        ['spec.screen', unit('unit.inches', s.displayInches)],
        ['spec.storage', storage(s.storageGb)],
        ['spec.camera', unit('unit.mp', s.mainCameraMp)],
        ['spec.battery', unit('unit.mah', s.batteryMah)],
        ['spec.network', s.network],
      )
      break
    }
    case 'laptops': {
      const s = product.specs
      rows.push(
        ['spec.screen', unit('unit.inches', s.displayInches)],
        ['spec.cpu', s.cpu],
        ['spec.gpu', s.graphics === 'discrete' ? s.gpu : undefined],
        ['spec.ram', unit('unit.gb', s.ramGb)],
        ['spec.storage', storage(s.storageGb)],
        ['spec.weight', unit('unit.kg', s.weightG / 1000)],
      )
      break
    }
    case 'tvs': {
      const s = product.specs
      rows.push(
        ['spec.screen', unit('unit.inches', s.displayInches)],
        ['spec.panel', s.panel],
        ['spec.refresh', unit('unit.hz', s.refreshHz)],
        ['spec.smart', s.smartPlatform],
      )
      break
    }
    case 'audio': {
      const s = product.specs
      rows.push(
        ['spec.kind', kind],
        ['spec.battery', hours(s.batteryHours ?? s.batteryHoursAncOn)],
        ['spec.anc', yesNo(s.noiseCancelling)],
        ['spec.ingress', s.ingressRating],
      )
      break
    }
    case 'gaming': {
      const s = product.specs
      rows.push(
        ['spec.kind', kind],
        ['spec.storage', storage(s.storageGb)],
        ['spec.discs', yesNo(s.discDrive)],
        ['spec.battery', hours(s.batteryHours)],
        ['spec.dpi', unit('unit.dpi', s.maxDpi)],
        ['spec.weight', unit('unit.grams', s.kind === 'console' ? undefined : s.weightG)],
      )
      break
    }
    case 'accessories': {
      const s = product.specs
      rows.push(
        ['spec.kind', kind],
        ['spec.power', unit('unit.watts', s.outputWatts)],
        ['spec.capacity', unit('unit.mah', s.capacityMah)],
        ['spec.storage', storage(s.storageGb)],
        ['spec.readSpeed', unit('unit.mbps', s.readMbPerSecond)],
        ['spec.dpi', unit('unit.dpi', s.maxDpi)],
        ['spec.battery', unit('unit.days', s.batteryDays)],
      )
    }
  }
  return rows.flatMap(([label, value]) => (value ? [{ label, value }] : []))
}
