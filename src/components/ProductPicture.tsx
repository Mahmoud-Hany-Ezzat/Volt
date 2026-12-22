import type { ReactNode } from 'react'
import { getKind, type ProductKind } from '@/data/catalog'
import type { Product } from '@/data/types'
import { useLocale } from '@/i18n/locale'
import styles from './ProductPicture.module.css'

/** The product's photo, or a painted drawing of its type until there is one. */
export function ProductPicture({ product }: { product: Product }) {
  const locale = useLocale()

  if (product.photo) {
    return <img className={styles.photo} src={product.photo} alt={product.name[locale]} loading="lazy" />
  }
  // Decorative: the drawing says no more than the product's name does.
  return (
    <svg className={styles.drawing} viewBox="0 0 160 160" aria-hidden>
      {drawings[drawingFor(product)]}
    </svg>
  )
}

type Drawing = ProductKind | 'phone' | 'laptop' | 'tv' | 'handheld'

function drawingFor(product: Product): Drawing {
  switch (product.category) {
    case 'phones':
      return 'phone'
    case 'laptops':
      return 'laptop'
    case 'tvs':
      return 'tv'
    case 'gaming':
      // A console with its own screen is a handheld.
      return product.specs.kind === 'console' && product.specs.displayInches ? 'handheld' : product.specs.kind
    default:
      return getKind(product)!
  }
}

/** Volt's bolt, painted on screens. Centred on x, y. */
function Bolt({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      className={styles.bolt}
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M5 -22 L-14 4 H-2 L-5 22 L14 -5 H2 Z"
    />
  )
}

const controller = (
  <>
    <path d="M48 50 H112 Q134 50 140 84 L146 114 Q146 132 132 130 Q124 128 112 108 H48 Q36 128 28 130 Q14 132 14 114 L20 84 Q26 50 48 50 Z" />
    <rect className={styles.amber} x="66" y="50" width="28" height="18" />
    <path className={styles.line} strokeWidth="8" d="M46 66 V88 M35 77 H57" />
    <g className={styles.dot}>
      <circle cx="114" cy="66" r="5" />
      <circle cx="114" cy="88" r="5" />
      <circle cx="103" cy="77" r="5" />
      <circle cx="125" cy="77" r="5" />
      <circle cx="65" cy="91" r="9" />
      <circle cx="95" cy="91" r="9" />
    </g>
  </>
)

const headphones = (
  <>
    <path className={styles.line} strokeWidth="11" d="M35 88 V74 A45 45 0 0 1 125 74 V88" />
    <rect className={styles.amber} x="20" y="78" width="26" height="48" rx="9" />
    <rect className={styles.amber} x="114" y="78" width="26" height="48" rx="9" />
    <rect x="46" y="84" width="10" height="36" rx="4" />
    <rect x="104" y="84" width="10" height="36" rx="4" />
  </>
)

const drawings: Record<Drawing, ReactNode> = {
  phone: (
    <>
      <rect className={styles.amber} x="70" y="18" width="58" height="108" rx="9" />
      <rect x="98" y="26" width="22" height="42" rx="7" />
      <g className={styles.dot}>
        <circle cx="109" cy="38" r="6" />
        <circle cx="109" cy="56" r="6" />
      </g>
      <rect className={styles.ink} x="32" y="32" width="58" height="108" rx="9" />
      <rect x="38" y="38" width="46" height="96" rx="4" />
      <path className={styles.line} d="M55 46 H67" />
      <Bolt x={61} y={88} />
    </>
  ),
  laptop: (
    <>
      <rect className={styles.ink} x="32" y="32" width="96" height="70" rx="5" />
      <rect x="39" y="39" width="82" height="56" />
      <Bolt x={80} y={67} />
      <path d="M30 102 H130 L148 128 H12 Z" />
      <path className={styles.line} d="M36 110 H124 M31 117 H129" />
      <path className={styles.amber} d="M66 121 H94 L96 128 H64 Z" strokeWidth="3" />
    </>
  ),
  tv: (
    <>
      <path className={styles.line} strokeWidth="7" d="M46 112 L36 132 M114 112 L124 132" />
      <rect className={styles.ink} x="10" y="26" width="140" height="86" rx="3" />
      <rect x="16" y="32" width="128" height="72" />
      <Bolt x={80} y={68} scale={1.3} />
    </>
  ),
  'over-ear': headphones,
  'on-ear': (
    <>
      <path className={styles.line} strokeWidth="7" d="M38 100 V74 A42 42 0 0 1 122 74 V100" />
      <circle className={styles.amber} cx="40" cy="106" r="19" />
      <circle className={styles.amber} cx="120" cy="106" r="19" />
      <circle cx="40" cy="106" r="8" />
      <circle cx="120" cy="106" r="8" />
    </>
  ),
  headset: (
    <>
      <path className={styles.line} strokeWidth="6" d="M33 124 Q36 146 72 144" />
      <rect className={styles.ink} x="66" y="137" width="22" height="13" rx="6" />
      {headphones}
    </>
  ),
  earbuds: (
    <>
      <g transform="rotate(-10 48 50)">
        <rect x="36" y="42" width="15" height="48" rx="7" />
        <ellipse className={styles.ink} cx="69" cy="44" rx="8" ry="12" />
        <rect x="32" y="26" width="34" height="36" rx="16" />
      </g>
      <g transform="rotate(10 112 50)">
        <rect x="109" y="42" width="15" height="48" rx="7" />
        <ellipse className={styles.ink} cx="91" cy="44" rx="8" ry="12" />
        <rect x="94" y="26" width="34" height="36" rx="16" />
      </g>
      <rect className={styles.amber} x="36" y="98" width="88" height="42" rx="19" />
      <path className={styles.line} strokeWidth="4" d="M37 112 H123" />
      <path className={styles.line} d="M74 125 H86" />
    </>
  ),
  speaker: (
    <>
      <path className={styles.line} strokeWidth="6" d="M122 56 Q124 28 142 40 Q152 50 140 62" />
      <rect className={styles.amber} x="22" y="52" width="116" height="66" rx="24" />
      <path className={styles.line} strokeWidth="4" d="M46 54 V116 M114 54 V116" />
      <ellipse className={styles.ink} cx="26" cy="85" rx="9" ry="27" />
      <ellipse className={styles.ink} cx="134" cy="85" rx="9" ry="27" />
      <circle cx="80" cy="85" r="24" />
      <Bolt x={80} y={85} scale={0.8} />
      <path className={styles.line} strokeWidth="7" d="M54 122 H66 M94 122 H106" />
    </>
  ),
  console: (
    <>
      <rect className={styles.ink} x="28" y="126" width="64" height="8" />
      <rect x="34" y="18" width="52" height="108" rx="4" />
      <rect className={styles.ink} x="54" y="18" width="12" height="108" />
      <path className={styles.line} strokeWidth="4" d="M76 32 V72" />
      <path className={styles.line} d="M44 32 V42" stroke="var(--volt-amber)" />
      <g transform="translate(62 70) scale(.54)" strokeWidth="8">
        {controller}
      </g>
    </>
  ),
  controller,
  handheld: (
    <>
      <path className={styles.amber} d="M38 46 H24 Q8 46 8 62 V100 Q8 116 24 116 H38 Z" />
      <path className={styles.amber} d="M122 46 H136 Q152 46 152 62 V100 Q152 116 136 116 H122 Z" />
      <rect className={styles.ink} x="38" y="46" width="84" height="70" />
      <rect x="45" y="53" width="70" height="56" />
      <Bolt x={80} y={81} />
      <g className={styles.dot}>
        <circle cx="23" cy="66" r="7" />
        <circle cx="137" cy="94" r="7" />
        <circle cx="137" cy="60" r="3" />
        <circle cx="137" cy="74" r="3" />
        <circle cx="130" cy="67" r="3" />
        <circle cx="144" cy="67" r="3" />
      </g>
      <path className={styles.line} strokeWidth="5" d="M23 86 V102 M15 94 H31" />
    </>
  ),
  mouse: (
    <>
      <path d="M46 62 Q46 24 80 24 Q114 24 114 62 V100 Q114 136 80 136 Q46 136 46 100 Z" />
      <path className={styles.amber} d="M80 24 Q46 24 46 62 V70 H80 Z" />
      <path className={styles.line} d="M46 70 H114 M80 24 V70" />
      <rect className={styles.ink} x="75" y="38" width="10" height="20" rx="5" />
    </>
  ),
  charger: (
    <>
      <path className={styles.line} strokeWidth="9" d="M64 54 V26 M96 54 V26" />
      <rect className={styles.ink} x="50" y="46" width="60" height="12" />
      <rect x="38" y="56" width="84" height="80" rx="8" />
      <g className={styles.dot}>
        <rect x="52" y="74" width="24" height="9" rx="4.5" />
        <rect x="52" y="92" width="24" height="9" rx="4.5" />
        <rect x="52" y="110" width="24" height="12" />
      </g>
      <Bolt x={98} y={97} />
    </>
  ),
  hub: (
    <>
      <path className={styles.line} strokeWidth="7" d="M34 80 V60 Q34 42 54 42 H92" />
      <rect className={styles.ink} x="90" y="33" width="24" height="18" />
      <rect className={styles.amber} x="114" y="37" width="12" height="10" />
      <rect x="12" y="78" width="136" height="42" rx="7" />
      <g className={styles.dot}>
        <rect x="24" y="92" width="24" height="14" />
        <rect x="55" y="92" width="24" height="14" />
        <path d="M86 92 H112 V101 L107 106 H91 L86 101 Z" />
        <rect x="119" y="95" width="18" height="8" rx="4" />
      </g>
    </>
  ),
  'power-bank': (
    <>
      <path className={styles.line} strokeWidth="6" d="M128 84 H142 Q152 84 152 72 V44 Q152 30 138 30 H92" />
      <rect className={styles.ink} x="68" y="21" width="24" height="18" />
      <rect className={styles.amber} x="56" y="25" width="12" height="10" />
      <rect className={styles.ink} x="116" y="76" width="18" height="16" />
      <rect className={styles.amber} x="10" y="58" width="108" height="76" rx="9" />
      <rect x="24" y="76" width="66" height="40" />
      <rect className={styles.ink} x="90" y="88" width="6" height="16" />
      <path className={styles.line} strokeWidth="11" d="M36 84 V108 M52 84 V108 M68 84 V108" />
    </>
  ),
  storage: (
    <>
      <path className={styles.line} strokeWidth="6" d="M80 58 V44 Q80 28 98 28 H112" />
      <rect className={styles.ink} x="110" y="20" width="18" height="16" />
      <rect className={styles.amber} x="128" y="23" width="10" height="10" />
      <rect className={styles.ink} x="70" y="48" width="20" height="12" />
      <rect className={styles.amber} x="42" y="58" width="76" height="80" rx="8" />
      <rect x="54" y="72" width="52" height="30" />
      <path className={styles.line} strokeWidth="4" d="M62 82 H98 M62 92 H84" />
      <path className={styles.line} d="M54 122 H66" />
    </>
  ),
  'wireless-charger': (
    <>
      <path className={styles.line} strokeWidth="7" d="M80 112 V130 Q80 144 94 144 H146" />
      <rect className={styles.ink} x="73" y="110" width="14" height="16" />
      <circle className={styles.amber} cx="80" cy="66" r="49" />
      <circle cx="80" cy="66" r="36" />
      <Bolt x={80} y={66} scale={1.1} />
    </>
  ),
}
