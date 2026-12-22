import type { ProductOf } from '../types.ts'
import { demoOffer, demoReview } from './demo.ts'

export const accessories: ProductOf<'accessories'>[] = [
  {
    slug: 'anker-735-charger-65w',
    category: 'accessories',
    brand: 'Anker',
    name: { ar: 'شاحن أنكر 735، 65 وات بـ3 مخارج', en: 'Anker 735 charger, 65W, 3 ports' },
    description: {
      ar: 'شاحن واحد للابتوب والموبايل والسماعة. فيه مخرجين USB-C ومخرج USB-A، والواحد من الـUSB-C بيوصل 65 وات لوحده.',
      en: 'One charger for a laptop, a phone and earbuds. It has two USB-C ports and one USB-A, and either USB-C port gives 65W when used alone.',
    },
    goodToKnow: {
      ar: 'الـ65 وات بتتقسم لما تشحن أكتر من جهاز، فاللابتوب هيشحن أبطأ.',
      en: 'The 65W is shared when you charge more than one device, so a laptop will charge more slowly.',
    },
    useCases: ['travel', 'work', 'university'],
    specs: { kind: 'charger', outputWatts: 65 },
    compatibility: {
      ports: [
        { type: 'usb-c', count: 2, maxOutputWatts: 65 },
        { type: 'usb-a', count: 1, maxOutputWatts: 22.5 },
      ],
    },
    specSources: [
      'https://service.anker.com/product-description/a085g000004xGpUAAU/anker-735-charger-ganprime-65w',
      'https://anker.com/au/products/a2668',
    ],
    offer: demoOffer(2199, 24),
    reviews: [
      demoReview(5, 'ar', 'بقيت أسافر بشاحن واحد بدل تلاتة.'),
      demoReview(4, 'en', 'Charges my IdeaPad and phone overnight without trouble.'),
      demoReview(4, 'ar', 'صغير وعملي، وبيسخّن شوية مع اللابتوب.'),
    ],
  },
  {
    slug: 'anker-341-usb-c-hub-7-in-1',
    category: 'accessories',
    brand: 'Anker',
    name: { ar: 'هاب أنكر 341 USB-C، 7 في 1', en: 'Anker 341 USB-C hub, 7-in-1' },
    description: {
      ar: 'بيزوّد للابتوب HDMI ومنفذين USB-A وقارئ كروت SD وmicroSD من منفذ USB-C واحد، وبيعدّي الشحن لحد 85 وات.',
      en: 'It adds HDMI, two USB-A ports and SD and microSD readers from a single USB-C port, and passes up to 85W through to the laptop.',
    },
    goodToKnow: {
      ar: 'الصورة 4K بس على 30 هرتز. مش بيشتغل مع نينتندو سويتش، ولازم منفذ USB-C في اللابتوب يكون بيطلّع صورة.',
      en: 'Video is 4K at 30Hz. It does not work with the Nintendo Switch, and your laptop’s USB-C port has to support video.',
    },
    useCases: ['work', 'university', 'travel'],
    specs: { kind: 'hub', outputWatts: 85 },
    compatibility: {
      ports: [
        { type: 'hdmi', count: 1, version: '1.4', videoOut: true },
        { type: 'usb-a', count: 2, version: '3.0' },
        // One USB-C port carries data, the other takes the charger and passes 85W on.
        { type: 'usb-c', count: 2 },
        { type: 'sd', count: 1 },
        { type: 'microsd', count: 1 },
      ],
      worksWith: ['windows', 'macos', 'chromeos'],
      notCompatibleWith: ['nintendo-switch'],
    },
    specSources: ['https://www.anker.com/products/a8346'],
    offer: demoOffer(1799, 19),
    reviews: [
      demoReview(5, 'en', 'Solved the missing ports on my MacBook Air in one go.'),
      demoReview(4, 'ar', 'شغال كويس مع البروجيكتور في الكلية.'),
      demoReview(3, 'ar', 'الـ30 هرتز باينة في حركة الماوس على الشاشة الكبيرة.'),
    ],
  },
  {
    slug: 'anker-737-power-bank-24000mah',
    category: 'accessories',
    brand: 'Anker',
    name: { ar: 'باور بانك أنكر 737، 24,000 مللي أمبير', en: 'Anker 737 power bank, 24,000mAh' },
    description: {
      ar: 'باور بانك 140 وات بيشحن لابتوب مش بس موبايل. مفيد لو شغلك في الطريق أو الكهرباء بتقطع.',
      en: 'A 140W power bank that charges a laptop, not only a phone. It helps if you work on the move or lose power at home.',
    },
    goodToKnow: {
      ar: 'تقيل، أكتر من نص كيلو. ولو هتسافر طيران، اسأل شركة الطيران عن حد البطاريات الأول.',
      en: 'It weighs over half a kilo. If you are flying, check the airline’s battery limit first.',
    },
    useCases: ['travel', 'work'],
    // Anker's own pages disagree on the weight (607g and 632g), so it is left out.
    specs: { kind: 'power-bank', outputWatts: 140, capacityMah: 24000 },
    compatibility: {
      ports: [
        { type: 'usb-c', count: 2, maxOutputWatts: 140 },
        { type: 'usb-a', count: 1, maxOutputWatts: 18 },
      ],
      charging: { connectors: ['usb-c'] },
    },
    specSources: [
      'https://service.anker.com/article-description/Introduction-to-the-Anker-737-Power-Bank-24K-A1289',
      'https://www.storagereview.com/review/anker-737-power-bank-review',
    ],
    offer: demoOffer(6499, 5),
    reviews: [
      demoReview(5, 'ar', 'شحن الماك بوك وأنا في القطر. غالي بس يستاهل.'),
      demoReview(4, 'en', 'Powerful, but you feel it in the bag.'),
      demoReview(4, 'ar', 'الشاشة اللي عليه بتقولك فاضل قد إيه، مفيدة جدًا.'),
    ],
  },
  {
    slug: 'apple-magsafe-charger-1m',
    category: 'accessories',
    brand: 'Apple',
    name: { ar: 'شاحن آبل MagSafe، متر واحد', en: 'Apple MagSafe charger, 1m' },
    description: {
      ar: 'بيلزق في ضهر الآيفون بالمغناطيس ويشحنه لاسلكي لحد 15 وات، من آيفون 12 وطالع. بيشحن كمان علبة إيربودز اللي بتدعم الشحن اللاسلكي.',
      en: 'It snaps to the back of an iPhone 12 or later and charges it wirelessly at up to 15W. It also charges AirPods cases that support wireless charging.',
    },
    goodToKnow: {
      ar: 'محتاج شاحن حائط USB-C بقوة 20 وات على الأقل، وده بيتباع لوحده.',
      en: 'You need a USB-C wall charger of at least 20W, which is sold separately.',
    },
    useCases: ['everyday', 'work'],
    specs: { kind: 'wireless-charger', outputWatts: 15 },
    compatibility: {
      ports: [{ type: 'usb-c', count: 1 }],
      worksWith: ['ios'],
    },
    specSources: ['https://www.apple.com/ie/shop/product/mgd74zm/a/magsafe-charger-1m'],
    offer: demoOffer(2299, 16),
    reviews: [
      demoReview(4, 'ar', 'مريح جنب السرير، بحط الموبايل من غير ما أدوّر على الكابل.'),
      demoReview(4, 'en', 'Handy on my desk. A cable is still faster when I am in a rush.'),
      demoReview(3, 'ar', 'السلك متر بس، وطلع محتاج شاحن لوحده.'),
    ],
  },
  {
    slug: 'samsung-t7-portable-ssd-1tb',
    category: 'accessories',
    brand: 'Samsung',
    name: { ar: 'هارد سامسونج T7 SSD محمول، 1 تيرا', en: 'Samsung T7 portable SSD, 1TB' },
    description: {
      ar: 'هارد SSD صغير بسرعة قراءة لحد 1,050 ميجا في الثانية. مناسب لملفات المونتاج والنسخ الاحتياطي.',
      en: 'A pocket-sized SSD that reads at up to 1,050MB/s, useful for video projects and backups.',
    },
    goodToKnow: {
      ar: 'السرعة دي محتاجة منفذ USB 3.2 Gen 2. على منفذ أقدم هيشتغل، بس أبطأ.',
      en: 'That speed needs a USB 3.2 Gen 2 port. It works on older ports, only more slowly.',
    },
    useCases: ['video-editing', 'work', 'photography'],
    // Samsung's datasheet and older listings disagree on the weight, so it is left out.
    specs: { kind: 'storage', storageGb: 1000, readMbPerSecond: 1050, writeMbPerSecond: 1000 },
    compatibility: { ports: [{ type: 'usb-c', count: 1, version: '3.2 Gen 2' }] },
    specSources: [
      'https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_Portable_SSD_T7_Datasheet_Rev2.0.pdf',
      'https://www.samsung.com/us/business/support/owners/product/t7-series-1tb/',
    ],
    offer: demoOffer(4899, 20),
    reviews: [
      demoReview(5, 'en', 'I edit straight from it and nothing stutters.'),
      demoReview(5, 'ar', 'نقلت 200 جيجا صور في دقايق.'),
      demoReview(4, 'ar', 'سريع وصغير، بس خلي بالك متضيّعوش.'),
    ],
  },
  {
    slug: 'logitech-mx-master-3s',
    category: 'accessories',
    brand: 'Logitech',
    name: { ar: 'ماوس لوجيتك MX Master 3S', en: 'Logitech MX Master 3S mouse' },
    description: {
      ar: 'ماوس شغل كبير بكليك هادي، بيتوصل بـ3 أجهزة وبيشتغل حتى على الإزاز. الشحنة بتقعد لحد 70 يوم.',
      en: 'A full-size work mouse with quiet clicks that pairs with three devices and tracks even on glass. A charge lasts up to 70 days.',
    },
    goodToKnow: {
      ar: 'وزنه 141 جرام ومعمول للإيد اليمين، فمش مناسب للألعاب السريعة ولا للأعسر.',
      en: 'At 141g and shaped for the right hand, it is a poor fit for fast games or left-handed users.',
    },
    useCases: ['work', 'video-editing'],
    specs: { kind: 'mouse', maxDpi: 8000, batteryDays: 70, weightG: 141 },
    compatibility: {
      ports: [{ type: 'usb-c', count: 1 }],
      charging: { connectors: ['usb-c'] },
      worksWith: ['windows', 'macos'],
    },
    specSources: [
      'https://www.logitech.com/en-us/products/mice/mx-master-3s.html',
      'https://www.logitech.com/en-eu/products/mice/mx-master-3s-business-wireless-mouse.html',
    ],
    offer: demoOffer(5199, 13),
    reviews: [
      demoReview(5, 'ar', 'العجلة الجانبية غيّرت شغلي على الإكسل.'),
      demoReview(5, 'en', 'I switch between two laptops with one button.'),
      demoReview(4, 'ar', 'مريح جدًا، بس كبير على الإيد الصغيرة.'),
    ],
  },
]
