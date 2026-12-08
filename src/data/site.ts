/** The one place that names the site's address: canonical, og:url, JSON-LD and sitemap all derive from it. */
// punycode (https://xn----btbblpmtkdmh8e2e.xn--p1ai), so canonical, og:url, JSON-LD and sitemap use the very same string
export const SITE_ORIGIN = new URL("https://черников-бюро.рф").origin
export const SITE_NAME = "Черников Бюро"

export const CONTACTS = {
  phoneDisplay: "+7 961 535 39 55",
  phoneHref: "tel:+79615353955",
  phoneIntl: "79615353955",
  email: "chernikov.buro@mail.ru",
  address: "г. Краснодар, ул. Зиповская, 5В",
  mapHref: `https://yandex.ru/maps/?text=${encodeURIComponent("Краснодар, улица Зиповская, 5В")}`,
} as const

export const MAX_HREF = "https://max.ru/u/f9LHodD0cOJ8uFh8PQqXB06_Wssg67Mdzi93M67ssNDt9Q1RtHN72kMBRoA"

export type SocialId = "telegram" | "whatsapp" | "max" | "vk" | "pinterest"

export interface Social {
  id: SocialId
  label: string
  href: string
}

export const SOCIALS: readonly Social[] = [
  { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/79615353955" },
  { id: "telegram", label: "Telegram", href: "https://t.me/chernikov_buro" },
  { id: "max", label: "MAX", href: MAX_HREF },
  { id: "vk", label: "ВКонтакте", href: "https://vk.com/club234231538" },
  { id: "pinterest", label: "Pinterest", href: "https://www.pinterest.com/Chernikov_buro" },
]

export interface NavLink {
  label: string
  href: string
}

/** Site sections: real pages (full page loads). */
export const NAV_PAGES: readonly NavLink[] = [
  { label: "Светильники", href: "/svetilniki/" },
  { label: "Мебель", href: "/mebel/" },
  { label: "Подбор света", href: "/podbor/" },
  { label: "Индивидуальные заказы", href: "/zakazy/" },
  { label: "Материалы", href: "/materialy/" },
  { label: "Мастерская", href: "/masterskaya/" },
  { label: "Блог", href: "/blog/" },
  { label: "Контакты", href: "/kontakty/" },
]

/** Sections of the home page; `/#id` works from any page. */
export const NAV_ANCHORS: readonly NavLink[] = [
  { label: "Каталог", href: "/#catalog" },
  { label: "Интерьеры", href: "/#interiors" },
  { label: "Умный свет", href: "/#light" },
  { label: "О нас", href: "/#about" },
  { label: "Как заказать", href: "/#process" },
]

export const DOCUMENTS = [
  { title: "Инструкция по установке", href: "/page96895356.html" },
  { title: "Руководство по эксплуатации", href: "/page97904946.html" },
  { title: "Сертификат соответствия", href: "/page98717036.html" },
] as const

export const PARTNERS = [
  { name: "Лемана ПРО", logo: "brand/partner-lemana.svg" },
  { name: "Партнёр бюро", logo: "brand/partner-1.svg" },
  { name: "Партнёр бюро", logo: "brand/partner-3.svg" },
] as const

export const LEGAL = {
  owner: "ИП Вербицкая И. И.",
  inn: "262902377718",
  ogrnip: "324237500196416",
  privacyHref: "/privacy_policy/",
  personalDataHref: "/page258051709.html",
} as const
