import type { Localized, Product } from './types.ts'

/**
 * What a product's sample reviews say, in short. Fixed text prepared for the demo; nothing is generated on the site.
 * Change a summary whenever its reviews change. The backend will write these from real reviews.
 */
export interface ReviewSummary {
  liked: Localized
  /** Left out when no review complains. */
  disliked?: Localized
}

export const reviewSummaries: Record<string, ReviewSummary> = {
  'samsung-galaxy-a55-5g-256gb': {
    liked: {
      ar: 'الشاشة، وبطارية بتكمّل اليوم، والتصوير بالنهار وبالليل',
      en: 'The screen, a battery that lasts the day, and photos by day and night',
    },
    disliked: {
      ar: 'تقيل شوية في الإيد، والشاحن اتشترى لوحده',
      en: 'A bit heavy in the hand, and the charger was bought separately',
    },
  },
  'samsung-galaxy-s24-256gb': {
    liked: {
      ar: 'الكاميرا والزووم، والسرعة، وحجم مريح في إيد واحدة',
      en: 'The camera and its zoom, the speed, and a size that works with one hand',
    },
    disliked: {
      ar: 'اللعب الكتير بيخلّص البطارية قبل آخر اليوم',
      en: 'A lot of gaming drains the battery before the day ends',
    },
  },
  'xiaomi-redmi-note-13-256gb': {
    liked: {
      ar: 'قيمته قصاد سعره، والشاحن في العلبة، والشاشة الكبيرة، ومدخل السماعة السلك',
      en: 'Value for the price, the charger in the box, the big screen, and support for wired earphones',
    },
    disliked: {
      ar: 'بيهنّج شوية في الألعاب التقيلة',
      en: 'It stutters a little in heavy games',
    },
  },
  'nothing-phone-2a-128gb': {
    liked: {
      ar: 'النظام الخفيف، والشكل، والشحن السريع، وبطارية يوم ونص',
      en: 'The clean software, the look, quick charging, and a day and a half of battery',
    },
    disliked: {
      ar: 'المساحة قليلة',
      en: 'The storage felt small',
    },
  },
  'apple-iphone-15-128gb': {
    liked: {
      ar: 'الكاميرا، وثبات الفيديو، وكابل واحد للموبايل واللابتوب',
      en: 'The camera, steady video, and one cable for phone and laptop',
    },
    disliked: {
      ar: 'الـ128 جيجا بتخلص بسرعة مع الفيديو، والشاحن محتاج ميزانية لوحده',
      en: 'Video fills the 128GB quickly, and a charger is an extra cost',
    },
  },
  'lenovo-ideapad-slim-5-14irl8': {
    liked: {
      ar: 'خفة الوزن، والكيبورد، وبطارية بتكفي يوم الكلية، والشحن بشاحن الموبايل',
      en: 'The light weight, the keyboard, a battery that lasts a day of classes, and charging from a phone charger',
    },
    disliked: {
      ar: 'السماعات عادية',
      en: 'The speakers are average',
    },
  },
  'asus-vivobook-16-x1605va': {
    liked: {
      ar: 'الشاشة الكبيرة، وشغل المكتب والمحاضرات، وسهولة زيادة الرام',
      en: 'The large screen, office work and lectures, and easy memory upgrades',
    },
    disliked: {
      ar: 'البطارية: واحد منهم مابيسيبش الشاحن',
      en: 'Battery life: one reviewer keeps the charger close',
    },
  },
  'acer-aspire-5-a515-58m': {
    liked: {
      ar: 'السرعة في التصفح والدراسة، والهدوء، وتوصيل الشاشة بكابل واحد',
      en: 'Speed for browsing and study, low noise, and one cable to a monitor',
    },
    disliked: {
      ar: 'ألوان الشاشة عادية ومش للتصميم',
      en: 'Screen colours are ordinary and not for design work',
    },
  },
  'apple-macbook-air-13-m3': {
    liked: {
      ar: 'الخفة والهدوء، والمونتاج السلس، والصوت، والاستغناء عن الشاحن في الكلية',
      en: 'The light, silent body, smooth video editing, the sound, and leaving the charger at home',
    },
    disliked: {
      ar: 'المخارج قليلة: واحد منهم اشترى هاب للفلاشة والشاشة',
      en: 'Few ports: one reviewer had to buy a hub for a USB stick and a monitor',
    },
  },
  'lenovo-loq-15irx9-rtx-4060': {
    liked: {
      ar: 'الألعاب على إعدادات عالية، والتبريد، وسرعة الرندر',
      en: 'Games on high settings, the cooling, and fast rendering',
    },
    disliked: {
      ar: 'صوت المراوح عالي وقت اللعب، والشاحن كبير',
      en: 'Loud fans while gaming, and a bulky charger',
    },
  },
  'hp-victus-15-fa1034nia': {
    liked: {
      ar: 'مناسب للكلية واللعب الخفيف، وشغّال تمام مع فيفا وفالورانت',
      en: 'Good for college and light gaming, and runs FIFA and Valorant well',
    },
    disliked: {
      ar: 'الرام محتاجة زيادة في رأي واحد منهم',
      en: 'One reviewer would add more memory first',
    },
  },
  'lg-oled-evo-c4-55': {
    liked: {
      ar: 'صورة الأفلام، خصوصًا بالليل، وتوصيل PS5 و Xbox مع بعض على 120 هرتز',
      en: 'Films, especially at night, and having a PS5 and an Xbox both connected at 120Hz',
    },
    disliked: {
      ar: 'الصالة المنورة بالنهار: واحد منهم بيقفل الستارة',
      en: 'Bright rooms: one reviewer closes the curtains at midday',
    },
  },
  'samsung-qn90d-65': {
    liked: {
      ar: 'وضوح الماتشات بالنهار، والصورة، والحجم',
      en: 'Clear matches in daylight, the picture, and the size',
    },
    disliked: {
      ar: 'السعر عالي، والتركيب على الحيطة محتاج اتنين',
      en: 'The high price, and it takes two people to mount',
    },
  },
  'tcl-c655-55': {
    liked: {
      ar: 'الصوت والبيز، والألوان على سعرها، وسهولة Google TV',
      en: 'The sound and bass, the colours for the price, and easy Google TV',
    },
    disliked: {
      ar: 'كان ناقصها منفذ USB كمان',
      en: 'One reviewer needed another USB port',
    },
  },
  'xiaomi-tv-a-43-2025': {
    liked: {
      ar: 'مناسبة لأوضة النوم، وصورتها واضحة، وخفيفة في التركيب',
      en: 'A good fit for a bedroom, a clear picture, and light enough to mount alone',
    },
    disliked: {
      ar: 'الصوت ضعيف في الأوضة الكبيرة',
      en: 'The sound is weak in a large room',
    },
  },
  'hisense-u7n-55': {
    liked: {
      ar: 'نعومة الحركة في الكورة والألعاب، والإضاءة القوية، والسعر',
      en: 'Smooth motion in football and games, the brightness, and the price',
    },
    disliked: {
      ar: 'القايمة محتاجة كام يوم تتعوّد عليها',
      en: 'The menu takes a few days to get used to',
    },
  },
  'sony-wh-1000xm5': {
    liked: {
      ar: 'العزل، والراحة في السفر الطويل، والصوت، والبطارية',
      en: 'The noise cancelling, comfort on a long flight, the sound, and the battery',
    },
    disliked: {
      ar: 'بتسخّن الودن في الصيف',
      en: 'They get warm on the ears in summer',
    },
  },
  'sony-wh-ch520': {
    liked: {
      ar: 'السعر، والبطارية، والخفة، ووضوح المكالمات',
      en: 'The price, the battery, the light weight, and clear calls',
    },
    disliked: {
      ar: 'بتضغط على الودن شوية بعد ساعتين',
      en: 'They press on the ears a little after two hours',
    },
  },
  'apple-airpods-pro-2-usb-c': {
    liked: {
      ar: 'سهولة التوصيل بالآيفون، والعزل في المترو، والمكالمات',
      en: 'Easy pairing with an iPhone, noise cancelling on the metro, and calls',
    },
    disliked: {
      ar: 'مش كل المميزات حسّها اللي استخدمها على سامسونج',
      en: 'One reviewer felt some features were missing on a Samsung phone',
    },
  },
  'samsung-galaxy-buds-fe': {
    liked: {
      ar: 'الثبات في الودن، والعزل على سعرها، وسرعة التوصيل بجالاكسي',
      en: 'A secure fit, noise cancelling for the price, and fast pairing with a Galaxy phone',
    },
    disliked: {
      ar: 'العلبة مابتشحنش لاسلكي وخامتها خفيفة',
      en: 'The case has no wireless charging and feels light',
    },
  },
  'soundcore-liberty-4-nc': {
    liked: {
      ar: 'الثبات في الجري، والبيز، والبطارية، والسعر',
      en: 'A secure fit for running, the bass, the battery, and the price',
    },
  },
  'jbl-flip-6': {
    liked: {
      ar: 'كمّلت بعد ما وقعت في المية، وصوتها عالي على حجمها الصغير',
      en: 'It kept working after falling in the water, and it is loud for its size',
    },
  },
  'sony-playstation-5-slim-disc-1tb': {
    liked: {
      ar: 'السرعة والهدوء، وتوفير الأسطوانات المستعملة',
      en: 'The speed, low noise, and saving money on used discs',
    },
    disliked: {
      ar: 'المساحة بتتملي بعد كام لعبة كبيرة، والدراع التاني محتاج ميزانية',
      en: 'A few big games fill the storage, and a second controller is an extra cost',
    },
  },
  'microsoft-xbox-series-s-512gb': {
    liked: {
      ar: 'الحجم الصغير، والسعر، و Game Pass للأولاد',
      en: 'The small size, the price, and Game Pass for the kids',
    },
    disliked: {
      ar: 'المساحة بتجبرك تمسح ألعاب، ومابيشغّلش أسطوانات',
      en: 'The storage means deleting games often, and it has no disc drive',
    },
  },
  'sony-dualsense-controller': {
    liked: {
      ar: 'الاهتزاز، والشغل مع Steam على اللابتوب',
      en: 'The vibration, and that it works with Steam on a laptop',
    },
    disliked: {
      ar: 'محتاج شحن كل كام يوم',
      en: 'It needs charging every few days',
    },
  },
  'logitech-g305-lightspeed': {
    liked: {
      ar: 'خفيف ودقيق ومن غير تأخير، والبطارية بتقعد شهرين تقريبًا',
      en: 'Light, accurate and no lag they could notice, with about two months per battery',
    },
    disliked: {
      ar: 'البطارية مش بتتشحن',
      en: "The battery isn't rechargeable",
    },
  },
  'hyperx-cloud-iii-wired': {
    liked: {
      ar: 'الراحة في اللعب الطويل، ووضوح المايك، والخامة، والنقل بين PS5 واللابتوب',
      en: 'Comfort in long sessions, a clear microphone, the build, and moving between a PS5 and a laptop',
    },
    disliked: {
      ar: 'السلك قصير شوية',
      en: 'The cable is a little short',
    },
  },
  'anker-735-charger-65w': {
    liked: {
      ar: 'شاحن واحد صغير للسفر، وبيشحن لابتوب وموبايل',
      en: 'One small charger for travel that handles a laptop and a phone',
    },
    disliked: {
      ar: 'بيسخّن شوية مع اللابتوب',
      en: 'It gets a little warm with a laptop',
    },
  },
  'anker-341-usb-c-hub-7-in-1': {
    liked: {
      ar: 'بيعوّض مخارج الماك بوك، وشغّال مع البروجيكتور',
      en: 'It adds the ports a MacBook lacks, and works with a projector',
    },
    disliked: {
      ar: 'الـ30 هرتز باينة في حركة الماوس على الشاشة الكبيرة',
      en: '30Hz shows in mouse movement on a large screen',
    },
  },
  'anker-737-power-bank-24000mah': {
    liked: {
      ar: 'بيشحن ماك بوك في السفر، والشاشة بتقول فاضل قد إيه',
      en: 'It charges a MacBook on the move, and its display shows how much is left',
    },
    disliked: {
      ar: 'غالي وتقيل في الشنطة',
      en: 'Expensive, and heavy in a bag',
    },
  },
  'apple-magsafe-charger-1m': {
    liked: {
      ar: 'الراحة جنب السرير وعلى المكتب',
      en: 'Handy by the bed and on a desk',
    },
    disliked: {
      ar: 'السلك متر بس، والكابل أسرع منه، ومحتاج شاحن لوحده',
      en: 'The cable is only a metre, wired charging is faster, and the power adapter is separate',
    },
  },
  'samsung-t7-portable-ssd-1tb': {
    liked: {
      ar: 'السرعة في نقل الملفات والمونتاج منه على طول، والحجم الصغير',
      en: 'Fast copying, editing straight from it, and the small size',
    },
    disliked: {
      ar: 'صغير لدرجة إنه ممكن يضيع',
      en: 'Small enough to lose',
    },
  },
  'logitech-mx-master-3s': {
    liked: {
      ar: 'العجلة الجانبية في الإكسل، والتنقل بين جهازين بزرار، والراحة',
      en: 'The side wheel in Excel, switching between two laptops with a button, and the comfort',
    },
    disliked: {
      ar: 'كبير على الإيد الصغيرة',
      en: 'Large for small hands',
    },
  },
  'apple-iphone-13-128gb': {
    liked: {
      ar: 'السرعة، والكاميرا بالنهار، والحجم الخفيف',
      en: 'The speed, the camera in daylight, and the light, handy size',
    },
    disliked: {
      ar: 'كابل Lightning بقى قديم',
      en: 'The Lightning cable feels old',
    },
  },
  'samsung-du8000-55': {
    liked: {
      ar: 'الصورة، والريموت السهل، والشكل الرفيع على الحيطة',
      en: 'The picture, the simple remote, and how slim it looks on the wall',
    },
    disliked: {
      ar: 'الأفلام الغامقة باهتة شوية',
      en: 'Dark films look a bit washed out',
    },
  },
  'nintendo-switch-oled': {
    liked: {
      ar: 'اللعب مع العيلة، وألوان الشاشة، وحمله في السفر',
      en: "Playing with the family, the screen's colours, and taking it on trips",
    },
    disliked: {
      ar: 'الألعاب غالية، وواحد منهم احتاج كارت ميموري من أول يوم',
      en: 'Games are expensive, and one reviewer needed a memory card from day one',
    },
  },
}

export function getReviewSummary({ slug }: Product): ReviewSummary | undefined {
  return reviewSummaries[slug]
}
