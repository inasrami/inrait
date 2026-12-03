/**
 * INRAIT services - fully internationalised.
 *
 * Usage inside a component:
 *   import { useServices, getBundleDiscount } from '../data/services.js'
 *   const { SERVICES } = useServices()   // reactive ComputedRef<Service[]>
 */

import { computed } from 'vue'
import { useLanguage } from '../composables/useLanguage.js'

// ─── Static data (never changes per language) ─────────────────────────────────

const ADDON_IDS = {
  onepager:    ['one-i18n',     'one-anim'],
  website:     ['website-cms',  'website-blog',  'website-seo',  'website-i18n',  'website-anim'],
  booking:     ['booking-pay',  'booking-sms',   'booking-gcal', 'booking-multi', 'booking-promo'],
  ecommerce:   ['eco-payment',  'eco-inventory', 'eco-reviews',  'eco-analytics', 'eco-discounts'],
  automation:  ['auto-crm',     'auto-invoice',  'auto-lead',    'auto-hosting',  'auto-report'],
  identity:    ['id-guide',     'id-social',     'id-print',     'id-ui',         'id-motion'],
  marketing:   ['mkt-strategy', 'mkt-content',   'mkt-ads',       'mkt-seo',       'mkt-reporting'],
  ai:          ['ai-chatbot',   'ai-voice',      'ai-docs',      'ai-insights',   'ai-training'],
}

const ADDON_PRICES = {
  onepager:    [99.99, 99.99],
  website:     [199.99, 149.99, 179.99, 99.99, 99.99],
  booking:     [249.99, 199.99, 149.99, 349.99, 179.99],
  ecommerce:   [199.99, 249.99, 179.99, 219.99, 159.99],
  automation:  [199.99, 179.99, 219.99, 249.99, 149.99],
  identity:    [149.99, 179.99, 119.99, 299.99, 249.99],
  marketing:   [249.99, 199.99, 299.99, 249.99, 149.99],
  ai:          [349.99, 399.99, 279.99, 299.99, 249.99],
}

const BASE_PRICES = {
  onepager:    290,
  website:     590,
  booking:     null,
  ecommerce:   999.99,
  automation:  null,
  identity:    449.99,
  marketing:   399.99,
  ai:          null,
  social:      150,
}

const HERO_FLAGS = {
  onepager:    true,
  website:     true,
  booking:     true,
  ecommerce:   false,
  automation:  true,
  identity:    false,
  marketing:   true,
  ai:          true,
  social:      false,
}

// Services billed on a recurring basis instead of a one-off project price
export const PRICE_UNITS = {
  social: 'month',
  marketing: 'month',
}

// Only add-ons explicitly described as monthly have recurring prices.
const MONTHLY_ADDON_IDS = new Set(['mkt-strategy', 'mkt-reporting'])

const ICONS = {
  onepager:    '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  website:     '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  booking:     '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 15l2 2 5-5"/>',
  ecommerce:   '<path d="M4 5h17l-2 9H7L5 2H2"/><path d="M7 18h.01M18 18h.01M7 18a2 2 0 102 2M18 18a2 2 0 102 2"/>',
  automation:  '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 11l7-4M8.5 13l7 4"/>',
  identity:    '<path d="M4 17.5V20h2.5L19 7.5 16.5 5 4 17.5zM15 6.5l2.5 2.5M12 21h9"/>',
  marketing:   '<path d="M4 11v2a2 2 0 002 2h2l3 5h2l-2-5 10-3V8L11 5 8 10H6a2 2 0 00-2 1zM21 8v8"/>',
  social:      '<path d="M21 12a8 8 0 01-11.5 7.2L4 20.5l1.4-4.6A8 8 0 1121 12z"/><path d="M9 11h6M9 14h3"/>',
  ai: '<rect x="4" y="4" width="16" height="16" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 1.5v2.5M15 1.5v2.5M9 20v2.5M15 20v2.5M1.5 9H4M1.5 15H4M20 9h2.5M20 15h2.5"/>',
}


const SERVICE_KEYS = ['onepager', 'website', 'social', 'ai', 'ecommerce', 'automation', 'booking', 'identity', 'marketing']
// ─── Composable ───────────────────────────────────────────────────────────────

/**
 * Builds the service list for any locale.
 * `translate` is a dot-path getter, e.g. (path) => resolve(locales.bg, path).
 * Pure function - the admin tools use it to produce documents in a language
 * that differs from the language the site is currently shown in.
 */
export function buildServices(translate) {
  return SERVICE_KEYS.map((key) => {
    // translate() returns the locale object at servicesData[key], or the path string
    // itself when the key is missing from the active locale.
    const raw  = translate(`servicesData.${key}`)
    const data = typeof raw === 'object' && raw !== null ? raw : null

    if (!data) {
      console.warn(`[services] Missing locale entry: servicesData.${key}`)
      return null
    }

    return {
      id:           key,
      hero:         HERO_FLAGS[key],
      icon:         ICONS[key],
      basePrice:    BASE_PRICES[key],
      quoteOnly:    BASE_PRICES[key] === null,
      priceUnit:    PRICE_UNITS[key] ?? null,
      title:        data.title,
      tag:          data.tag,
      body:         data.body,
      bestFor:      data.bestFor,
      timeline:     data.timeline,
      deliverables: data.deliverables,
      // Merge locale label with static id and price
      addons: (data.addons ?? []).map((addon, i) => ({
        id:    ADDON_IDS[key]?.[i],
        label: addon.label,
        price: ADDON_PRICES[key]?.[i],
        priceUnit: MONTHLY_ADDON_IDS.has(ADDON_IDS[key]?.[i]) ? 'month' : null,
      })).filter(a => a.id),
    }
  }).filter(Boolean)
}

export function useServices() {
  const { t } = useLanguage()

  const SERVICES = computed(() => buildServices(t))

  return { SERVICES }
}

// ─── Bundle discounts ─────────────────────────────────────────────────────────

export const BUNDLE_DISCOUNTS = [
  { minServices: 2, percent: 10 },
  { minServices: 3, percent: 15 },
]

export function getBundleDiscount(serviceCount) {
  return [...BUNDLE_DISCOUNTS]
    .reverse()
    .find(d => serviceCount >= d.minServices) ?? null
}

// Shared by the service picker and contact summary so their estimates agree.
export function calculateEstimate(catalogue, serviceIds = [], addonIds = []) {
  const services = catalogue.filter(service => serviceIds.includes(service.id))
  const addons = services.flatMap(service => service.addons)
    .filter(addon => addonIds.includes(addon.id))
  const discount = getBundleDiscount(services.filter(service => service.basePrice !== null).length)
  const lines = [
    ...services.map(service => ({ price: service.basePrice ?? 0, priceUnit: service.priceUnit })),
    ...addons,
  ]
  const amounts = ['once', 'month'].map(period => {
    const cents = lines.reduce((sum, line) =>
      (line.priceUnit ?? 'once') === period ? sum + Math.round(line.price * 100) : sum, 0)
    // Keep the existing whole-euro discount rounding, independently per billing period.
    const discountCents = discount ? Math.round(cents * discount.percent / 10_000) * 100 : 0
    return { period, subtotal: cents / 100, total: (cents - discountCents) / 100 }
  }).filter(amount => amount.subtotal > 0)

  return { services, addons, discount, amounts,
    subtotal: amounts.length > 1 ? null : amounts[0]?.subtotal ?? 0,
    total: amounts.length > 1 ? null : amounts[0]?.total ?? 0,
    hasQuoteOnly: services.some(service => service.quoteOnly) }
}
