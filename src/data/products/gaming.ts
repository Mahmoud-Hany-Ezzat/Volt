import type { ProductOf } from '../types.ts'
import { demoOffer, demoReview } from './demo.ts'

export const gaming: ProductOf<'gaming'>[] = [
  {
    slug: 'sony-playstation-5-slim-disc-1tb',
    category: 'gaming',
    brand: 'Sony',
    name: { ar: 'بلايستيشن 5 سليم بمشغل أقراص، 1 تيرا', en: 'PlayStation 5 Slim with disc drive, 1TB' },
    description: {
      ar: 'النسخة اللي بتقرأ أسطوانات، فتقدر تشتري ألعاب مستعملة وتبيع اللي خلصتها. مساحتها 1 تيرا.',
      en: 'The version with a disc drive, so you can buy used games and sell the ones you finish. It has 1TB of storage.',
    },
    goodToKnow: {
      ar: 'عشان تلعب بـ120 هرتز لازم الشاشة نفسها تدعمها.',
      en: 'Playing at 120Hz needs a TV that supports it.',
    },
    useCases: ['gaming', 'movies'],
    specs: {
      kind: 'console',
      storageGb: 1000,
      discDrive: true,
      weightG: 3200,
    },
    compatibility: {
      ports: [
        { type: 'hdmi', count: 1, version: '2.1', videoOut: true },
        { type: 'usb-c', count: 2 },
        { type: 'usb-a', count: 2 },
        { type: 'ethernet', count: 1 },
      ],
      bluetooth: '5.1',
      worksWith: ['ps5'],
    },
    specSources: [
      'https://blog.playstation.com/2023/10/10/new-look-for-ps5-console-this-holiday-season/',
      'https://en.wikipedia.org/wiki/PlayStation_5',
    ],
    offer: demoOffer(31999, 9),
    reviews: [
      demoReview(5, 'ar', 'تحميل الألعاب سريع جدًا، والأسطوانات المستعملة وفّرت عليا كتير.'),
      demoReview(5, 'en', 'Quiet and quick. I would still budget for a second controller.'),
      demoReview(4, 'ar', 'ممتاز، بس المساحة بتتملي بعد كام لعبة كبيرة.'),
    ],
  },
  {
    slug: 'microsoft-xbox-series-s-512gb',
    category: 'gaming',
    brand: 'Microsoft',
    name: { ar: 'إكس بوكس سيريس S، 512 جيجا', en: 'Xbox Series S, 512GB' },
    description: {
      ar: 'جهاز صغير للي بيلعب من Game Pass أو بينزّل ألعابه. بيطلّع لحد 1440p و120 فريم في الألعاب اللي بتدعم ده.',
      en: 'A small console for people who play from Game Pass or download their games. It reaches 1440p and 120 frames per second in games that support it.',
    },
    goodToKnow: {
      ar: 'مفيش مشغل أسطوانات خالص، ومش هينفع تركّب واحد. محتاج إنترنت كويس للتحميل.',
      en: 'It has no disc drive and disc games will not work on it. You need a decent internet connection for downloads.',
    },
    useCases: ['gaming'],
    specs: {
      kind: 'console',
      storageGb: 512,
      discDrive: false,
      maxOutputHeight: 1440,
      maxFps: 120,
      weightG: 1928,
    },
    compatibility: {
      ports: [
        { type: 'hdmi', count: 1, version: '2.1', videoOut: true },
        { type: 'usb-a', count: 3, version: '3.1 Gen 1' },
        { type: 'ethernet', count: 1 },
      ],
      worksWith: ['xbox-series'],
    },
    specSources: ['https://www.xbox.com/en-US/consoles/xbox-series-s'],
    offer: demoOffer(19499, 6),
    reviews: [
      demoReview(4, 'en', 'Tiny box, and Game Pass keeps my kids busy.'),
      demoReview(4, 'ar', 'سعره كويس للبداية. الـ512 جيجا بتخلّيك تمسح وتنزّل كتير.'),
      demoReview(3, 'ar', 'خد بالك إنه من غير أسطوانات، أنا كان عندي ألعاب قديمة ومنفعتش.'),
    ],
  },
  {
    slug: 'nintendo-switch-oled',
    category: 'gaming',
    brand: 'Nintendo',
    name: { ar: 'نينتندو سويتش OLED', en: 'Nintendo Switch OLED' },
    description: {
      ar: 'تلعب بيه في إيدك على شاشة 7 بوصة، أو تحطه في القاعدة وتكمّل على التليفزيون. حلو للعيلة وللسفر.',
      en: 'Play in your hands on a 7-inch screen, or drop it in the dock and carry on with the TV. It works well for families and travel.',
    },
    goodToKnow: {
      ar: 'المساحة 64 جيجا بس، فاحسب معاه كارت microSD. وعلى التليفزيون آخره 1080p.',
      en: 'Storage is only 64GB, so plan for a microSD card. On a TV it tops out at 1080p.',
    },
    useCases: ['gaming', 'travel'],
    specs: {
      kind: 'console',
      storageGb: 64,
      discDrive: false,
      displayInches: 7,
      maxOutputHeight: 1080,
      batteryHours: 9,
      weightG: 422,
    },
    compatibility: {
      ports: [
        { type: 'usb-c', count: 1 },
        { type: 'audio-3.5mm', count: 1 },
        { type: 'microsd', count: 1 },
        // HDMI is on the dock, which comes in the box.
        { type: 'hdmi', count: 1, videoOut: true },
      ],
      bluetooth: '4.1',
      charging: { connectors: ['usb-c'] },
      worksWith: ['nintendo-switch'],
    },
    specSources: ['https://www.nintendo.com/us/gaming-systems/switch/tech-specs/'],
    offer: demoOffer(17999, 0),
    reviews: [
      demoReview(5, 'en', 'Mario Kart with the whole family every Friday.'),
      demoReview(4, 'ar', 'الشاشة ألوانها حلوة. اشتريت كارت ميموري معاه من أول يوم.'),
      demoReview(4, 'ar', 'رفيق السفر بتاعي، بس الألعاب غالية.'),
    ],
  },
  {
    slug: 'sony-dualsense-controller',
    category: 'gaming',
    brand: 'Sony',
    name: { ar: 'دراع سوني DualSense', en: 'Sony DualSense wireless controller' },
    description: {
      ar: 'دراع PS5 الأصلي، وبيشتغل كمان على الكمبيوتر والماك بالبلوتوث أو بكابل USB-C.',
      en: 'The PS5’s own controller. It also works with a PC or Mac over Bluetooth or a USB-C cable.',
    },
    goodToKnow: {
      ar: 'على الكمبيوتر، مقاومة الزراير والاهتزاز الدقيق ممكن يحتاجوا الكابل، ومش كل الألعاب بتدعمهم.',
      en: 'On a PC, the adaptive triggers and haptic feedback may need the cable, and not every game supports them.',
    },
    useCases: ['gaming'],
    specs: {
      kind: 'controller',
      connection: ['bluetooth', 'wired'],
      weightG: 280,
    },
    compatibility: {
      ports: [
        { type: 'usb-c', count: 1 },
        { type: 'audio-3.5mm', count: 1 },
      ],
      bluetooth: '5.1',
      charging: { connectors: ['usb-c'] },
      worksWith: ['ps5', 'windows', 'macos'],
    },
    specSources: [
      'https://playstation.com/en-no/accessories/dualsense-wireless-controller',
      'https://psu.com/news/dualsense-wireless-controller-specifications-guide',
      'https://www.dell.com/en-us/shop/p/APD/AD636248/',
    ],
    offer: demoOffer(4299, 28),
    reviews: [
      demoReview(5, 'ar', 'الاهتزاز بيخليك تحس بالأرض تحت العربية.'),
      demoReview(4, 'en', 'Works with Steam on my laptop. I play with the cable in.'),
      demoReview(3, 'ar', 'دراع ممتاز بس محتاج شحن كل كام يوم.'),
    ],
  },
  {
    slug: 'logitech-g305-lightspeed',
    category: 'gaming',
    brand: 'Logitech',
    name: { ar: 'ماوس لوجيتك G305 لاسلكي', en: 'Logitech G305 wireless gaming mouse' },
    description: {
      ar: 'ماوس ألعاب لاسلكي 99 جرام بحساس لحد 12,000 DPI، وبطارية قلم AA بتكمّل 250 ساعة.',
      en: 'A 99g wireless gaming mouse with a 12,000 DPI sensor. One AA battery lasts up to 250 hours.',
    },
    goodToKnow: {
      ar: 'بيتوصل بريسيفر USB-A. لو اللابتوب USB-C بس هتحتاج محوّل.',
      en: 'It connects through a USB-A receiver. If your laptop only has USB-C, you will need an adapter.',
    },
    useCases: ['gaming', 'work'],
    specs: {
      kind: 'mouse',
      connection: ['2.4ghz'],
      maxDpi: 12000,
      batteryHours: 250,
      weightG: 99,
    },
    compatibility: {
      ports: [{ type: 'usb-a', count: 1 }],
      worksWith: ['windows', 'macos', 'chromeos'],
    },
    specSources: [
      'https://www.logitechg.com/en-us/products/gaming-mice/g305-lightspeed-wireless-gaming-mouse.html',
      'https://logitechg.com/en-my/products/gaming-mice/g305-lightspeed-wireless-gaming-mouse.html',
    ],
    offer: demoOffer(1899, 35),
    reviews: [
      demoReview(5, 'en', 'No lag I can notice and I change the battery every couple of months.'),
      demoReview(5, 'ar', 'خفيف ودقيق في فالورانت.'),
      demoReview(4, 'ar', 'كويس جدًا، بس كنت أفضّل بطارية بتتشحن.'),
    ],
  },
  {
    slug: 'hyperx-cloud-iii-wired',
    category: 'gaming',
    brand: 'HyperX',
    name: { ar: 'سماعة هايبر إكس Cloud III بسلك', en: 'HyperX Cloud III wired headset' },
    description: {
      ar: 'سماعة بمايك بيتفك، بتشتغل على كل الأجهزة اللي عندنا: PS5 وXbox وسويتش والكمبيوتر. مدخلها 3.5 مللي ومعاها وصلة USB-C ومحوّل USB-A.',
      en: 'A headset with a detachable mic that works with every console we sell, plus PC and Mac. It has a 3.5mm plug and comes with a USB-C dongle and a USB-A adapter.',
    },
    goodToKnow: {
      ar: 'سلك السماعة 1.2 متر، قصير لو قاعد بعيد عن الجهاز. وصّلها في الدراع أسهل.',
      en: 'The headset cable is 1.2m, short if you sit far from the console. Plugging it into the controller is easier.',
    },
    useCases: ['gaming', 'calls'],
    specs: {
      kind: 'headset',
      connection: ['wired'],
      weightG: 308,
    },
    compatibility: {
      ports: [
        { type: 'audio-3.5mm', count: 1 },
        { type: 'usb-c', count: 1 },
        { type: 'usb-a', count: 1 },
      ],
      worksWith: ['ps5', 'xbox-series', 'nintendo-switch', 'windows', 'macos'],
    },
    specSources: [
      'https://www.hp.com/bd-en/products/accessories/product-details/product-specifications/2101455772',
    ],
    offer: demoOffer(4699, 11),
    reviews: [
      demoReview(4, 'ar', 'مريحة في اللعب الطويل وصوت المايك واضح لصحابي.'),
      demoReview(5, 'en', 'I move it between my PS5 and laptop without changing any settings.'),
      demoReview(4, 'ar', 'خامتها متينة، بس السلك قصير شوية.'),
    ],
  },
]
