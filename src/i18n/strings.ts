export const locales = ['ar', 'en'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'ar'

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale)
}

const ar = {
  'brand.tagline': 'قولّنا محتاج إيه… ونقولك تشتري إيه',
  'nav.categories': 'الأقسام',
  'nav.help': 'المساعدة',
  'nav.wishlist': 'المفضلة',
  'nav.cart': 'العربة',
  'nav.switchLanguage': 'English',
  'nav.switchLanguageLabel': 'Switch to English',
  'nav.home': 'الصفحة الرئيسية لـ Volt',
  'category.phones': 'موبايلات',
  'category.laptops': 'لابتوبات',
  'category.tvs': 'شاشات',
  'category.audio': 'صوتيات',
  'category.gaming': 'ألعاب',
  'category.accessories': 'إكسسوارات',
  'home.askLabel': 'اكتب اللي محتاجه بكلامك',
  'home.askPlaceholder': 'مثلًا: لابتوب للجامعة ومونتاج خفيف، تحت ٣٥ ألف',
  'home.askButton': 'اسأل Volt',
  'home.examples': 'جرّب:',
  'home.example1': 'موبايل كاميرته حلوة تحت ٢٠ ألف',
  'home.example2': 'سماعة بلوتوث للجيم',
  'home.example3': 'شاشة ٥٥ بوصة للماتشات',
  'stub.title': 'القسم ده لسه بنجهّزه',
  'stub.body': 'الصفحة دي هتتبني في المرحلة الجاية.',
  'stub.back': 'ارجع للرئيسية',
  'notFound.title': 'الصفحة دي مش موجودة',
  'notFound.body': 'يمكن اللينك اتغيّر. جرّب تسأل Volt أو ارجع للرئيسية.',
  'footer.demo': 'نسخة تجريبية: المنتجات والأسعار والتقييمات بيانات للعرض فقط.',
  'footer.rights': 'Volt',
}

const en: Record<keyof typeof ar, string> = {
  'brand.tagline': "Tell us what you need. We'll tell you what to buy.",
  'nav.categories': 'Categories',
  'nav.help': 'Help',
  'nav.wishlist': 'Wishlist',
  'nav.cart': 'Cart',
  'nav.switchLanguage': 'عربي',
  'nav.switchLanguageLabel': 'التحويل للعربي',
  'nav.home': 'Volt home',
  'category.phones': 'Phones',
  'category.laptops': 'Laptops',
  'category.tvs': 'TVs',
  'category.audio': 'Audio',
  'category.gaming': 'Gaming',
  'category.accessories': 'Accessories',
  'home.askLabel': 'Describe what you need, in your own words',
  'home.askPlaceholder': 'e.g. a laptop for university and light editing, under 35,000 EGP',
  'home.askButton': 'Ask Volt',
  'home.examples': 'Try:',
  'home.example1': 'A phone with a great camera under 20,000',
  'home.example2': 'Bluetooth earbuds for the gym',
  'home.example3': 'A 55-inch TV for watching football',
  'stub.title': "We're still stocking this aisle",
  'stub.body': 'This page is built in the next phase.',
  'stub.back': 'Back to home',
  'notFound.title': "This page doesn't exist",
  'notFound.body': 'The link may have changed. Ask Volt or go back home.',
  'footer.demo': 'Demo version: products, prices and ratings are sample data.',
  'footer.rights': 'Volt',
}

export type StringKey = keyof typeof ar

export const strings: Record<Locale, Record<StringKey, string>> = { ar, en }
