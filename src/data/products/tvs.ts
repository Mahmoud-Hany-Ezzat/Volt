import type { ProductOf } from '../types.ts'
import { demoOffer, demoReview } from './demo.ts'

const uhd = { width: 3840, height: 2160 }

export const tvs: ProductOf<'tvs'>[] = [
  {
    slug: 'lg-oled-evo-c4-55',
    category: 'tvs',
    brand: 'LG',
    name: { ar: 'إل جي OLED evo C4، 55 بوصة', en: 'LG OLED evo C4, 55-inch' },
    description: {
      ar: 'شاشة OLED يعني الأسود فيها أسود فعلًا، وده بيبان في الأفلام والأوضة ضلمة. الأربع منافذ HDMI كلهم 2.1، فتوصّل أكتر من جهاز ألعاب بـ4K و120 هرتز.',
      en: 'An OLED screen, so black areas switch off completely, which shows most in films with the lights down. All four HDMI ports are 2.1, so more than one console can run at 4K 120Hz.',
    },
    goodToKnow: {
      ar: 'لو أوضتك شمسها قوية، شاشة Mini-LED هتبقى أوضح بالنهار.',
      en: 'In a room with strong sun, a Mini-LED TV will be easier to see during the day.',
    },
    useCases: ['movies', 'gaming', 'football'],
    specs: {
      displayInches: 55,
      panel: 'OLED',
      resolution: uhd,
      refreshHz: 120,
      maxVariableRefreshHz: 144,
      smartPlatform: 'webOS',
      weightG: 14100,
    },
    compatibility: {
      ports: [
        { type: 'hdmi', count: 4, version: '2.1' },
        { type: 'usb-a', count: 3, version: '2.0' },
      ],
      bluetooth: '5.1',
    },
    specSources: ['https://www.lg.com/uk/tvs-soundbars/oled-evo/oled55c44la/'],
    offer: demoOffer(58999, 4),
    reviews: [
      demoReview(5, 'ar', 'الأفلام عليها حاجة تانية خالص، خصوصًا بالليل.'),
      demoReview(5, 'en', 'PS5 and Xbox are both plugged in at 120Hz and I never swap cables.'),
      demoReview(4, 'ar', 'صورة رائعة، بس الصالة عندي منورة جدًا وبقفل الستارة الضهر.'),
    ],
  },
  {
    slug: 'samsung-qn90d-65',
    category: 'tvs',
    brand: 'Samsung',
    name: { ar: 'سامسونج Neo QLED QN90D، 65 بوصة', en: 'Samsung Neo QLED QN90D, 65-inch' },
    description: {
      ar: 'شاشة 65 بوصة بإضاءة Mini-LED، مناسبة لصالة كبيرة أو منورة. فيها 4 منافذ HDMI 2.1.',
      en: 'A 65-inch TV with Mini-LED backlighting, a good match for a large or bright living room. It has four HDMI 2.1 ports.',
    },
    goodToKnow: {
      ar: 'الـ144 هرتز محتاجة كمبيوتر ألعاب متوصل بيها. وقيس الحيطة قبل ما تطلب 65 بوصة.',
      en: 'You only get 144Hz from a connected gaming PC. Measure your wall before ordering a 65-inch set.',
    },
    useCases: ['football', 'movies', 'gaming'],
    // Refresh rate is sold as 100Hz or 120Hz depending on the market, so it is left out.
    specs: {
      displayInches: 65,
      panel: 'Mini-LED',
      resolution: uhd,
      maxVariableRefreshHz: 144,
      smartPlatform: 'Tizen',
    },
    compatibility: {
      ports: [
        { type: 'hdmi', count: 4, version: '2.1' },
        { type: 'usb-a', count: 2 },
      ],
    },
    specSources: [
      'https://www.samsung.com/uk/tvs/qled-tv/qn90d-65-inch-neo-qled-4k-tizen-os-smart-tv-qe65qn90datxxu/',
      'https://www.tomsguide.com/tvs/samsung-qn90d-neo-qled-tv-review',
    ],
    offer: demoOffer(74999, 2),
    reviews: [
      demoReview(5, 'ar', 'الماتشات بالنهار واضحة جدًا والشباك مفتوح.'),
      demoReview(4, 'en', 'Bright, sharp and huge. It took two of us to get it on the wall.'),
      demoReview(4, 'ar', 'صورة ممتازة، والسعر عالي بس فرق الحجم باين.'),
    ],
  },
  {
    slug: 'tcl-c655-55',
    category: 'tvs',
    brand: 'TCL',
    name: { ar: 'تي سي إل C655، 55 بوصة QLED', en: 'TCL C655 QLED, 55-inch' },
    description: {
      ar: 'شاشة QLED بنظام Google TV وسماعات فيها صب ووفر 15 وات، يعني ممكن تأجّل شراء ساوند بار.',
      en: 'A QLED set with Google TV and a built-in 15W subwoofer, so a soundbar can wait.',
    },
    goodToKnow: {
      ar: 'الشاشة 60 هرتز، يعني مش هتستفيد من وضع الـ120 هرتز في PS5 أو Xbox. وفيها منفذ USB واحد.',
      en: 'The panel is 60Hz, so it will not show the 120Hz modes on a PS5 or Xbox. There is one USB port.',
    },
    useCases: ['movies', 'football', 'everyday'],
    specs: {
      displayInches: 55,
      panel: 'QLED',
      resolution: uhd,
      refreshHz: 60,
      smartPlatform: 'Google TV',
    },
    compatibility: {
      ports: [
        { type: 'hdmi', count: 3, version: '2.1' },
        { type: 'usb-a', count: 1 },
      ],
    },
    specSources: [
      'https://brl.se/bilder/artiklar/pdf/15155C655.pdf',
      'https://www.harveynorman.com.au/tcl-55-inch-c655-4k-qled-google-tv.html',
    ],
    offer: demoOffer(24499, 13),
    reviews: [
      demoReview(4, 'ar', 'الصوت فاجئني، فيه بيز من غير سماعات زيادة.'),
      demoReview(4, 'en', 'Good colours for the price and Google TV is easy for my parents.'),
      demoReview(3, 'ar', 'كويسة للمسلسلات. كنت محتاج منفذ USB كمان.'),
    ],
  },
  {
    slug: 'xiaomi-tv-a-43-2025',
    category: 'tvs',
    brand: 'Xiaomi',
    name: { ar: 'شاومي TV A 2025، 43 بوصة', en: 'Xiaomi TV A 2025, 43-inch' },
    description: {
      ar: 'أصغر وأرخص شاشة عندنا: 43 بوصة 4K بنظام Google TV. حجمها مناسب لأوضة النوم.',
      en: 'The smallest and cheapest TV we list, a 43-inch 4K set with Google TV that fits a bedroom.',
    },
    goodToKnow: {
      ar: 'الصوت 8 وات في كل ناحية، يكفي أوضة صغيرة. منفذ USB واحد.',
      en: 'Its two 8W speakers suit a small room. There is one USB port.',
    },
    useCases: ['everyday', 'movies'],
    specs: {
      displayInches: 43,
      panel: 'LED',
      resolution: uhd,
      refreshHz: 60,
      smartPlatform: 'Google TV',
      weightG: 5900,
    },
    compatibility: {
      ports: [
        { type: 'hdmi', count: 3 },
        { type: 'usb-a', count: 1, version: '2.0' },
      ],
      bluetooth: '5.0',
    },
    specSources: ['https://www.mi.com/global/product/xiaomi-tv-a-43-2025/specs/'],
    offer: demoOffer(12999, 21),
    reviews: [
      demoReview(4, 'ar', 'مناسبة جدًا لأوضة النوم، ويوتيوب ونتفليكس شغالين تمام.'),
      demoReview(4, 'en', 'Light enough to mount on my own. Picture is clear.'),
      demoReview(3, 'ar', 'الصوت ضعيف لو الأوضة كبيرة.'),
    ],
  },
  {
    slug: 'hisense-u7n-55',
    category: 'tvs',
    brand: 'Hisense',
    name: { ar: 'هايسنس U7N، 55 بوصة Mini-LED', en: 'Hisense U7N Mini-LED, 55-inch' },
    description: {
      ar: 'شاشة 120 هرتز بإضاءة Mini-LED، والحركة السريعة بتبان عليها أنعم من شاشات الـ60 هرتز. اختيار قوي للماتشات والألعاب بسعر أقل من الـOLED.',
      en: 'A 120Hz Mini-LED TV, so fast movement looks smoother than on a 60Hz set. A strong choice for football and gaming at less than the price of the OLED.',
    },
    goodToKnow: {
      ar: 'نظامها VIDAA مش Google TV، فاتأكد إن التطبيقات اللي بتستخدمها موجودة عليه.',
      en: 'It runs VIDAA, not Google TV. Check that the apps you use are available on it.',
    },
    useCases: ['football', 'gaming', 'movies'],
    specs: {
      displayInches: 55,
      panel: 'Mini-LED',
      resolution: uhd,
      refreshHz: 120,
      maxVariableRefreshHz: 144,
      smartPlatform: 'VIDAA',
      weightG: 13900,
    },
    compatibility: {
      ports: [
        // Hisense's datasheet says all four are 2.1; TechRadar's review says two are 2.0.
        { type: 'hdmi', count: 4 },
        { type: 'usb-a', count: 1, version: '3.0' },
        { type: 'usb-a', count: 1, version: '2.0' },
        { type: 'ethernet', count: 1 },
      ],
    },
    specSources: ['https://zajadacz.de/documents/AZ_DB_DA_Datenblatt_55U7NQ.pdf'],
    offer: demoOffer(33999, 7),
    reviews: [
      demoReview(5, 'ar', 'الكورة عليها ناعمة ومفيش تقطيع في الحركة.'),
      demoReview(4, 'en', 'Smooth with my PS5. The menu takes a few days to get used to.'),
      demoReview(4, 'ar', 'إضاءتها قوية في الصالة وسعرها معقول.'),
    ],
  },
  {
    slug: 'samsung-du8000-55',
    category: 'tvs',
    brand: 'Samsung',
    name: { ar: 'سامسونج Crystal UHD DU8000، 55 بوصة', en: 'Samsung Crystal UHD DU8000, 55-inch' },
    description: {
      ar: 'شاشة 55 بوصة 4K للمسلسلات والقنوات العادية، بنظام Tizen بتاع سامسونج.',
      en: 'A 55-inch 4K TV for series and regular channels, running Samsung’s Tizen system.',
    },
    goodToKnow: {
      ar: 'شاشة LED عادية، فالأسود فيها أقرب للرمادي الغامق مقارنة بالـOLED والـMini-LED.',
      en: 'It is a standard LED panel, so dark scenes look greyer than on an OLED or Mini-LED set.',
    },
    useCases: ['everyday', 'movies'],
    // Listed as 50Hz or 60Hz depending on the market, and no source gave its port count.
    specs: {
      displayInches: 55,
      panel: 'LED',
      resolution: uhd,
      smartPlatform: 'Tizen',
    },
    compatibility: {},
    specSources: [
      'https://www.samsung.com/ie/tvs/uhd-4k-tv/du8000-55-inch-crystal-uhd-4k-tizen-os-smart-tv-ue55du8000kxxu/',
    ],
    offer: demoOffer(21999, 0),
    reviews: [
      demoReview(4, 'ar', 'صورة نضيفة والريموت صغير وسهل.'),
      demoReview(3, 'en', 'Fine for the news and series. Dark films look a bit washed out.'),
      demoReview(4, 'ar', 'شكلها رفيع على الحيطة وعملية للبيت.'),
    ],
  },
]
