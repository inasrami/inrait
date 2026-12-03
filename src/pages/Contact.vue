<template>
  <div class="relative min-h-screen px-6 pt-32 pb-40 overflow-hidden">

    <div class="absolute right-0 pointer-events-none top-1/4"
      style="width:600px;height:600px;background:radial-gradient(ellipse at right,rgba(164,224,75,0.06) 0%,transparent 70%);" />

    <div class="max-w-[1080px] mx-auto">
      <h1 class="mb-6 font-display fade-up"
        style="font-size:clamp(60px,11vw,130px);letter-spacing:0.02em;line-height:0.95;transition-delay:0.05s;">
        {{ t('contact.line1') }}
      </h1>
      <p class="text-text-muted text-[18px] mb-20 max-w-lg leading-relaxed fade-up"
        style="font-weight:300;transition-delay:0.1s;">
        {{ t('contact.sub') }}
      </p>

      <div class="grid grid-cols-1 gap-16 lg:grid-cols-2">

        <!-- Form -->
        <div class="contact-form-panel fade-up" style="transition-delay:0.15s;">
          <div class="form-heading">
            <span class="form-kicker">01 / {{ t('contact.label') }}</span>
            <h2>{{ t('contact.message') }}</h2>
          </div>

          <section v-if="hasEstimate" class="estimate-summary" aria-labelledby="estimate-heading">
            <h3 id="estimate-heading">{{ t('contact.estimateTitle') }}</h3>
            <ul>
              <li v-for="service in estimate.services" :key="service.id">
                <span>{{ service.title }}</span>
                <span>{{ service.quoteOnly ? t('servicesPage.quotedSeparately') : `€${service.basePrice.toLocaleString()}` }}<template v-if="service.priceUnit === 'month'"> {{ t('servicesPage.perMonth') }}</template></span>
              </li>
              <li v-for="addon in estimate.addons" :key="addon.id">
                <span>+ {{ addon.label }}</span><span>€{{ addon.price.toLocaleString() }}<template v-if="addon.priceUnit === 'month'"> {{ t('servicesPage.perMonth') }}</template></span>
              </li>
            </ul>
            <p v-if="estimate.discount">{{ t('contact.bundleDiscount') }}: −{{ estimate.discount.percent }}%</p>
            <p v-for="amount in estimate.amounts" :key="amount.period" :data-billing-period="amount.period" class="estimate-total">
              {{ t(amount.period === 'month' ? 'servicesPage.estimateMonthly' : 'servicesPage.estimateOnce') }}: ~€{{ amount.total.toLocaleString() }}
            </p>
            <p v-if="estimate.hasQuoteOnly">{{ t('contact.quoteOnlyNote') }}</p>
            <p>{{ t('servicesPage.pricingNote') }}</p>
          </section>

          <form @submit.prevent="handleSubmit" @invalid.capture="handleInvalid" @input="errorMsg = ''" class="flex flex-col gap-6">

            <div class="form-trap" aria-hidden="true">
              <label for="contact-trap">Website</label>
              <input id="contact-trap" v-model="form.website" name="website" type="text" tabindex="-1" autocomplete="off" />
            </div>

            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div class="form-group">
                <label class="form-label" for="contact-name">{{ t('contact.name') }}</label>
                <input v-model="form.name" id="contact-name" name="name" type="text" class="form-input" :placeholder="t('contact.namePh')" autocomplete="name" required :aria-invalid="Boolean(errorMsg)" />
              </div>
              <div class="form-group">
                <label class="form-label" for="contact-email">{{ t('contact.email') }}</label>
                <input v-model="form.email" id="contact-email" name="email" type="email" class="form-input" :placeholder="t('contact.emailPh')" autocomplete="email" required :aria-invalid="Boolean(errorMsg)" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="project-type">{{ t('contact.type') }}</label>
              <select v-model="form.type" id="project-type" name="project_type" class="form-input">
                <option value="">{{ t('contact.typePh') }}</option>
                <option v-for="service in SERVICES" :key="service.id" :value="service.id">{{ service.title }}</option>
                <option value="unsure">{{ t('contact.typeUnsure') }}</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="project-budget">{{ t('contact.budget') }}</label>
              <select v-model="form.budget" id="project-budget" name="budget" class="form-input">
                <option value="">{{ t('contact.budgetPh') }}</option>
                <option v-for="(opt, i) in t('contact.budgets')" :key="i" :value="`budget-${i}`">{{ opt }}</option>
                <option value="unsure">{{ t('contact.budgetUnsure') }}</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="project-message">{{ t('contact.message') }}</label>
              <textarea v-model="form.message" id="project-message" name="message" class="form-input" rows="5" :aria-invalid="Boolean(errorMsg)"
                :placeholder="t('contact.messagePh')"
                required />
            </div>

            <div class="form-group">
              <label class="form-label" for="existing-website">{{ t('contact.website') }}</label>
              <input v-model="form.existingWebsite" id="existing-website" name="existing_website" type="url" class="form-input" :placeholder="t('contact.websitePh')" autocomplete="url" />
            </div>

            <label class="consent-row">
              <input v-model="form.consent" type="checkbox" required />
              <span>{{ t('contact.consent') }} <RouterLink :to="localizedPath('/privacy')" class="text-accent underline-offset-2 hover:underline">{{ t('contact.privacyLink') }}</RouterLink>.</span>
            </label>

            <!-- Error message -->
            <div v-if="errorMsg" class="flex items-center gap-3 p-4 rounded-xl" role="alert" aria-live="polite"
              style="background:rgba(255,80,80,0.07);border:1px solid rgba(255,80,80,0.2);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff6060" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span class="text-[13px]" style="color:#ff9090;">{{ errorMsg }}</span>
            </div>

            <button type="submit" class="form-submit btn-primary w-full justify-center py-5 text-[16px]"
              :disabled="loading || submitted" :aria-busy="loading" style="cursor: pointer;">
              <Transition name="btn-state" mode="out-in">
                <!-- Idle -->
                <span v-if="!loading && !submitted" key="idle" class="btn-state">
                  {{ t('contact.send') }}
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </span>
                <!-- Sending -->
                <span v-else-if="loading" key="loading" class="btn-state">
                  <span class="spinner" />
                  {{ t('contact.sending') }}
                </span>
                <!-- Success -->
                <span v-else key="sent" class="btn-state">
                  <svg class="check-pop" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  {{ t('contact.sent') }}
                </span>
              </Transition>
            </button>

            <button v-if="submitted" type="button" class="text-[13px] text-text-muted underline underline-offset-4" @click="resetForm">
              {{ t('contact.sendAnother') }}
            </button>

          

          </form>
        </div>

        <!-- Right column -->
        <div class="flex flex-col gap-8 fade-up" style="transition-delay:0.25s;">

          <div class="p-8 card-glass">
            <h3 class="font-semibold text-[18px] mb-6">{{ t('contact.directTitle') }}</h3>
            <div class="flex flex-col gap-5">
              <a href="mailto:inrait.web@gmail.com" class="contact-item" data-cursor>
                <div class="contact-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                </div>
                <div>
                  <div class="text-[11px] text-text-dim uppercase tracking-widest mb-0.5">{{ t('contact.emailLabel') }}</div>
                  <div class="text-[15px]">inrait.web@gmail.com</div>
                </div>
              </a>
              <a href="tel:+359876566094" class="contact-item" data-cursor>
                <div class="contact-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.01 4.2 2 2 0 012 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 9.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                </div>
                <div>
                  <div class="text-[11px] text-text-dim uppercase tracking-widest mb-0.5">{{ t('contact.phoneLabel') }}</div>
                  <div class="text-[15px]">+359 876 566 094</div>
                </div>
              </a>
              <div class="contact-item">
                <div class="contact-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div>
                  <div class="text-[11px] text-text-dim uppercase tracking-widest mb-0.5">{{ t('contact.locationLabel') }}</div>
                  <div class="text-[15px]">{{ t('contact.locationVal') }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="p-8 card-glass">
            <h3 class="font-semibold text-[18px] mb-6">{{ t('contact.onlineTitle') }}</h3>
            <div class="flex flex-col gap-4">
              <a href="https://www.linkedin.com/company/inrait/?" target="_blank" rel="noopener" class="contact-item" data-cursor>
                <div class="contact-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
                </div>
                <div>
                  <div class="text-[11px] text-text-dim uppercase tracking-widest mb-0.5">LinkedIn</div>
                  <div class="text-[15px]">https://www.linkedin.com/company/inrait/?</div>
                </div>
              </a>
            </div>
          </div>

          <div class="p-6 rounded-2xl" style="background:rgba(164,224,75,0.05);border:1px solid rgba(164,224,75,0.2);">
            <div class="mb-3 font-semibold text-[15px]" style="color:var(--accent);">{{ t('contact.nextTitle') }}</div>
            <p class="text-text-muted text-[14px] leading-relaxed">
              {{ t('contact.nextBody') }}
            </p>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useFadeUp } from '../composables/useFadeUp.js'
import { useSeo } from '../composables/useSeo.js'
import { useLanguage } from '../composables/useLanguage.js'
import { useJsonLd, breadcrumbSchema } from '../composables/Usejsonld.js'
import { useServices, calculateEstimate } from '../data/services.js'

useFadeUp()
const { t, localizedPath } = useLanguage()
useSeo(() => ({
  title:       t('seo.contact.title'),
  description: t('seo.contact.description'),
  canonical:   '/contact',
}))
useJsonLd(breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Contact', url: '/contact' }]))

const loading   = ref(false)
const submitted = ref(false)
const errorMsg  = ref('')

const form = reactive({ name: '', email: '', type: '', budget: '', message: '', website: '', existingWebsite: '', consent: false })
const route = useRoute()
const { SERVICES } = useServices()

function queryIds(value) {
  return (typeof value === 'string' ? value.split(',') : [])
    .map(id => id.trim())
    .filter(Boolean)
}

// The cached form still observes the route while the privacy policy is open.
const enquiryQuery = computed((previous) => route.name === 'contact' ? route.query : previous ?? {})
const estimate = computed(() => calculateEstimate(
  SERVICES.value, queryIds(enquiryQuery.value.services), queryIds(enquiryQuery.value.addons)
))
const hasEstimate = computed(() => estimate.value.services.length > 0)
const estimateMessage = computed(() => {
  if (!hasEstimate.value) return ''
  const lines = [
    t('contact.estimateServices'),
    ...estimate.value.services.map(service =>
      `- ${service.title}${service.quoteOnly ? ` — ${t('servicesPage.quotedSeparately')}` : ''}`),
  ]
  if (estimate.value.addons.length) {
    lines.push('', t('contact.estimateAddons'))
    lines.push(...estimate.value.addons.map(addon => `- ${addon.label}`))
  }
  return `${lines.join('\n')}\n\n`
})

// Translate only untouched generated copy; never replace a visitor's draft.
watch(estimateMessage, (message, previous) => {
  if (!submitted.value && (form.message === previous || (!previous && !form.message))) {
    form.message = message
  }
}, { immediate: true })
watch(() => estimate.value.services.map(service => service.id).join(','), () => {
  if (!form.type && estimate.value.services.length === 1) form.type = estimate.value.services[0].id
}, { immediate: true })

const budgetLabel = computed(() => form.budget === 'unsure'
  ? t('contact.budgetUnsure')
  : t('contact.budgets')[Number(form.budget.replace('budget-', ''))] || 'Not specified')

// Access the environment variables here
const EMAILJS_SERVICE_ID  = import.meta.env.VITE_EMAILJS_SERVICE_ID
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const EMAILJS_PUBLIC_KEY  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

async function handleSubmit() {
  errorMsg.value = ''

  if (form.website) return

  if (!form.name.trim() || !form.email.trim() || !form.message.trim() || !form.consent) {
    errorMsg.value = t('contact.errorFill')
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errorMsg.value = t('contact.errorEmail')
    return
  }

  loading.value = true

  try {
    if (!window.emailjs) {
      await loadScript('https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js')
      window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY })
    }

    await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      from_name:    form.name,
      from_email:   form.email,
      project_type: SERVICES.value.find(service => service.id === form.type)?.title || (form.type === 'unsure' ? t('contact.typeUnsure') : 'Not specified'),
      budget:       form.budget ? budgetLabel.value : 'Not specified',
      existing_website: form.existingWebsite,
      message:      form.message,
    })

    submitted.value = true
    Object.assign(form, { name: '', email: '', type: '', budget: '', message: '', website: '', existingWebsite: '', consent: false })

  } catch (err) {
    console.error('EmailJS error:', err)
    errorMsg.value = t('contact.errorFail')
  } finally {
    loading.value = false
  }
}

function handleInvalid(event) {
  const field = event.target
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return
  errorMsg.value = field.type === 'email' && field.validity.typeMismatch
    ? t('contact.errorEmail')
    : field.id === 'existing-website'
      ? t('contact.errorWebsite')
      : t('contact.errorFill')
}

function resetForm() {
  submitted.value = false
  errorMsg.value = ''
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = src
    s.onload = resolve
    s.onerror = reject
    document.head.appendChild(s)
  })
}
</script>

<style scoped>
.contact-form-panel { padding: 28px; background: rgba(255,255,255,0.025); border: 1px solid var(--border); border-radius: 16px; }
.form-heading { padding-bottom: 24px; margin-bottom: 28px; border-bottom: 1px solid var(--border); }
.form-kicker { display: block; margin-bottom: 12px; color: var(--accent); font-size: 10px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; }
.form-heading h2 { max-width: 380px; color: var(--text); font-family: 'Bebas Neue', sans-serif; font-size: clamp(32px, 5vw, 52px); font-weight: 400; letter-spacing: 0.02em; line-height: 0.95; }
.form-heading p { max-width: 400px; margin-top: 12px; color: var(--text-muted); font-size: 14px; line-height: 1.65; }
.estimate-summary { margin-bottom: 28px; padding: 18px; border: 1px solid var(--border-strong); border-radius: 8px; color: #aaa; font-size: 13px; line-height: 1.6; }
.estimate-summary h3 { color: var(--text); font-size: 16px; font-weight: 600; margin-bottom: 12px; }
.estimate-summary ul { list-style: none; padding: 0; }
.estimate-summary li { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 8px; }
.estimate-summary li span:first-child { min-width: 0; overflow-wrap: anywhere; }
.estimate-summary li span:last-child { flex-shrink: 0; max-width: 45%; text-align: right; }
.estimate-summary p { margin-top: 12px; }
.estimate-summary .estimate-total { color: var(--accent); font-size: 20px; font-weight: 600; }
.form-group { display: flex; flex-direction: column; gap: 8px; }
.form-trap { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
.form-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: #aaa; }
.form-input {
  background: rgba(0,0,0,0.2);
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  padding: 15px 16px;
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s ease, background 0.2s ease;
  cursor: text;
  resize: none;
  width: 100%;
}
.form-input::placeholder { color: #999; }
.form-input:focus { border-color: var(--accent); background: rgba(164,224,75,0.035); box-shadow: 0 0 0 3px rgba(164,224,75,0.08); }
.form-input[type="select"], select.form-input { cursor: pointer; }
.form-input option { background: #111; color: var(--text); }
.consent-row { display: flex; align-items: flex-start; gap: 10px; color: var(--text-muted); font-size: 12px; line-height: 1.5; cursor: pointer; }
.consent-row input { width: 16px; height: 16px; flex-shrink: 0; margin-top: 1px; accent-color: var(--accent); cursor: pointer; }
.form-submit { min-height: 58px; border-radius: 8px; }
.form-success { color: var(--accent); font-size: 13px; line-height: 1.5; }

/* Submit button state swap: quick fade out, slightly longer fade in (100ms + 200ms) */
.btn-state { display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.btn-state-leave-active { transition: opacity 100ms ease-out; }
.btn-state-enter-active { transition: opacity 200ms cubic-bezier(0.16, 1, 0.3, 1); }
.btn-state-enter-from, .btn-state-leave-to { opacity: 0; }
.check-pop { transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1); }
.btn-state-enter-from .check-pop { transform: scale(0.6); }
@media (prefers-reduced-motion: reduce) {
  .btn-state-enter-from .check-pop { transform: none; }
}
.form-footnote { display: flex; align-items: flex-start; gap: 8px; color: var(--text-dim); font-size: 11px; line-height: 1.5; }
.availability-dot { width: 7px; height: 7px; flex-shrink: 0; margin-top: 4px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px var(--accent); }

.contact-item {
  display: flex; align-items: center; gap: 14px;
  padding: 8px 0; border-bottom: 1px solid var(--border);
  transition: color 0.2s ease; cursor: pointer;
}
.contact-item:last-child { border-bottom: none; }
.contact-item:hover .contact-icon { background: rgba(164,224,75,0.15); }
.contact-icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; background: rgba(164,224,75,0.07);
  border: 1px solid rgba(164,224,75,0.15); transition: background 0.2s ease;
}

.spinner {
  width: 16px; height: 16px; border-radius: 50%;
  border: 2px solid rgba(0,0,0,0.3);
  border-top-color: #000;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .contact-form-panel { padding: 22px 18px; }
  .form-heading { margin-bottom: 22px; }
}
</style>