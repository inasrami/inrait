import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../src/App.vue'
import { useLanguage } from '../src/composables/useLanguage.js'
import { buildServices, calculateEstimate } from '../src/data/services.js'
import { languageGuard, routes } from '../src/router/index.js'

vi.mock('@unhead/vue', () => ({ useHead: () => {} }))
vi.mock('../src/composables/useSeo.js', () => ({ useSeo: () => {} }))
vi.mock('../src/composables/Usejsonld.js', () => ({
  useJsonLd: () => {}, breadcrumbSchema: () => ({}), serviceListSchema: () => ({}),
}))
vi.mock('../src/composables/useFadeUp.js', () => ({ useFadeUp: () => {} }))
vi.mock('../src/composables/useScrollScenes.js', () => ({ useScrollScenes: () => {} }))
vi.mock('../src/components/SiteLoader.vue', () => ({ default: { template: '<div />' } }))
vi.mock('../src/components/AppFooter.vue', () => ({ default: { template: '<div />' } }))
vi.mock('../src/components/ScrollProgress.vue', () => ({ default: { template: '<div />' } }))
vi.mock('../src/components/CookieBanner.vue', () => ({ default: { template: '<div />' } }))
vi.mock('../src/components/WhatsappButton.vue', () => ({ default: { template: '<div />' } }))

const { t, setLang } = useLanguage()
const estimate = (services, addons) => calculateEstimate(buildServices(t), services, addons)
let app, host
afterEach(() => {
  app?.unmount()
  host?.remove()
  app = host = undefined
  setLang('en')
})

describe('estimate billing periods', () => {
  it('applies the existing package discount separately without a mixed total', () => {
    const result = estimate(['onepager', 'social'])
    expect(result.discount.percent).toBe(10)
    expect(result.amounts).toEqual([
      { period: 'once', subtotal: 290, total: 261 },
      { period: 'month', subtotal: 150, total: 135 },
    ])
    expect(result.total).toBeNull()
  })

  it('keeps ongoing marketing and setup add-ons in their stated billing periods', () => {
    const result = estimate(['marketing'], ['mkt-strategy', 'mkt-reporting', 'mkt-ads'])
    expect(result.amounts).toEqual([
      { period: 'once', subtotal: 299.99, total: 299.99 },
      { period: 'month', subtotal: 799.97, total: 799.97 },
    ])
    expect(estimate(['booking']).amounts).toEqual([])
    expect(estimate(['booking']).hasQuoteOnly).toBe(true)
  })

  it('shows separately labelled amounts in both public pages and preserves the quote handoff', async () => {
    setLang('en')
    const router = createRouter({ history: createMemoryHistory(), routes })
    router.beforeEach(languageGuard)
    await router.push('/services')
    host = document.createElement('div')
    document.body.append(host)
    app = createApp(App).use(router)
    app.mount(host)
    host.querySelector('#onepager .card-header').click()
    host.querySelector('#social .card-header').click()
    await nextTick()

    const expectSplit = scope => {
      expect(scope.querySelector('[data-billing-period=once]').textContent).toMatch(/€261/)
      expect(scope.querySelector('[data-billing-period=once]').textContent).toContain(t('servicesPage.estimateOnce'))
      expect(scope.querySelector('[data-billing-period=month]').textContent).toMatch(/€135/)
      expect(scope.querySelector('[data-billing-period=month]').textContent).toContain(t('servicesPage.estimateMonthly'))
      expect(scope.textContent).not.toContain('€396')
    }
    expectSplit(host.querySelector('.discount-banner'))
    const bar = host.querySelector('.quote-bar')
    expectSplit(bar)
    bar.querySelector('a').click()
    await vi.waitFor(() => {
      expect(router.currentRoute.value.name).toBe('contact')
      expect(host.querySelector('.estimate-summary')).not.toBeNull()
    })
    expect(router.currentRoute.value.query.services.split(',')).toEqual(['onepager', 'social'])
    expectSplit(host.querySelector('.estimate-summary'))
  })
})
