<template>
  <nav
    class="fixed top-0 left-0 z-50 w-full glass-nav"
    :class="scrolled ? 'h-14' : 'h-16'"
    style="transition: height 0.3s ease;"
  >
    <div class="max-w-[1080px] mx-auto h-full px-6 flex items-center justify-between">

      <!-- Logo -->
      <RouterLink to="/" class="nav-brand flex items-center select-none" @click="handleLogoClick">
        <img src="/images/WhiteLogo.webp" alt="" class="w-10 h-10" />
        <span class="nav-wordmark">IN<span>R</span>AIT</span>
      </RouterLink>

      <!-- Desktop nav -->
      <div class="items-center hidden gap-7 md:flex">

        <!-- Scroll-anchor links (home page only) -->
        <a
          v-for="link in navLinks"
          :key="link.id"
          :href="`${localizedPath('/', isBG ? 'bg' : 'en')}#${link.id}`"
          class="nav-link"
          :class="{ 'nav-link--active': activeSection === link.id }"
          @click.prevent="scrollToSection(link.id)"
        >
          {{ t(link.labelKey) }}
        </a>

        <!-- Page links -->
        <RouterLink to="/services" class="nav-link" active-class="nav-link--active">
          {{ t('nav.services') }}
        </RouterLink>

        <RouterLink to="/blog" class="nav-link blog-link" active-class="nav-link--active">
          {{ t('nav.blog') }}
        </RouterLink>

        <!-- Divider -->
        <span class="nav-divider" />

        <!-- Language toggle -->
        <button class="lang-btn" @click="switchLanguage" style="cursor: pointer;"
          :aria-label="`Switch to ${isBG ? 'English' : 'Bulgarian'}`">

          <span class="lang-code">{{ isBG ? 'BG' : 'EN' }}</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        <RouterLink to="/contact" class="btn-primary text-[13px] py-[10px] px-5">
          {{ t('nav.letsTalk') }}
        </RouterLink>
      </div>

      <!-- Mobile right: lang + burger -->
      <div class="flex items-center gap-3 md:hidden">
        <button class="lang-btn" @click="switchLanguage" style="cursor: pointer;"
          :aria-label="`Switch to ${isBG ? 'English' : 'Bulgarian'}`">

          <span class="lang-code">{{ isBG ? 'BG' : 'EN' }}</span>
        </button>
        <button class="flex flex-col gap-[5px] p-2" style="cursor: pointer;"
          @click="mobileOpen = !mobileOpen" :aria-expanded="mobileOpen" aria-controls="mobile-menu" :aria-label="t('nav.toggleMenu')">
          <span class="block w-5 h-[1.5px] bg-white transition-all duration-300 origin-center"
            :style="mobileOpen ? 'transform: rotate(45deg) translate(5px, 5px)' : ''" />
          <span class="block w-5 h-[1.5px] bg-white transition-all duration-300"
            :style="mobileOpen ? 'opacity: 0' : ''" />
          <span class="block w-5 h-[1.5px] bg-white transition-all duration-300 origin-center"
            :style="mobileOpen ? 'transform: rotate(-45deg) translate(5px, -5px)' : ''" />
        </button>
      </div>

    </div>
  </nav>

  <!-- Mobile overlay -->
  <Teleport to="body">
    <Transition name="mobile-menu">
      <div v-if="mobileOpen" id="mobile-menu" class="mobile-menu" @click.self="mobileOpen = false">
        <div class="flex flex-col items-center gap-8 text-center">
          <a
            v-for="link in navLinks"
            :key="link.id"
            :href="`/#${link.id}`"
            class="font-display text-[52px] mobile-nav-item"
            :class="{ 'mobile-nav-item--active': activeSection === link.id }"
            @click.prevent="scrollToSection(link.id); mobileOpen = false"
          >
            {{ t(link.labelKey) }}
          </a>
          <RouterLink to="/services" class="font-display text-[52px] mobile-nav-item"
            :class="{ 'mobile-nav-item--active': route.path === '/services' }"
            @click="mobileOpen = false">
            {{ t('nav.services') }}
          </RouterLink>
          <RouterLink to="/blog" class="font-display text-[52px] mobile-nav-item"
            :class="{ 'mobile-nav-item--active': route.path.startsWith('/blog') }"
            @click="mobileOpen = false">
            {{ t('nav.blog') }}
          </RouterLink>
          <RouterLink to="/contact" class="px-8 py-4 mt-2 text-base btn-primary"
            @click="mobileOpen = false">
            {{ t('nav.letsTalk') }}
          </RouterLink>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useLanguage } from '../composables/useLanguage.js'

const router        = useRouter()
const route         = useRoute()
const mobileOpen    = ref(false)
const scrolled      = ref(false)
const activeSection = ref('')

const { t, setLang, localizedPath, isBG } = useLanguage()

const navLinks = [
  { id: 'work',    labelKey: 'nav.work'    },
  { id: 'about',   labelKey: 'nav.about'   },
  { id: 'process', labelKey: 'nav.process' },
]

function onScroll() { scrolled.value = window.scrollY > 40 }

let observers = []
function initObservers() {
  observers.forEach(o => o.disconnect())
  observers = []
  navLinks.forEach(({ id }) => {
    const el = document.getElementById(id)
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) activeSection.value = id },
      { rootMargin: '-15% 0px -45% 0px', threshold: 0 }
    )
    observer.observe(el)
    observers.push(observer)
  })
}
function destroyObservers() {
  observers.forEach(o => o.disconnect())
  observers = []
  activeSection.value = ''
}

async function scrollToSection(id) {
  mobileOpen.value = false
  if (route.path !== '/' && route.path !== '/bg') await router.push(localizedPath('/', isBG.value ? 'bg' : 'en'))
  await nextTick()
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}

function handleLogoClick() {
  if (route.path === '/' || route.path === '/bg') {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
}

function switchLanguage() {
  const nextLanguage = isBG.value ? 'en' : 'bg'
  const target = {
    path: localizedPath(route.path, nextLanguage),
    query: route.query,
    hash: route.hash,
  }

  setLang(nextLanguage)
  // Preserve the form or estimate picker. Vue Router treats locale aliases as the same route.
  if (route.name === 'contact' || route.name === 'services') return router.push({ ...target, force: true })
  window.location.assign(router.resolve(target).href)
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  if (route.path === '/' || route.path === '/bg') initObservers()
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  destroyObservers()
})
watch(() => route.path, async (path) => {
  if (path === '/' || path === '/bg') {
    await nextTick()
    initObservers()
  }
  else destroyObservers()
})
</script>

<style scoped>
.nav-link--active { color: var(--text) !important; }
.nav-link--active::after { width: 100% !important; }

.nav-brand { gap: 9px; }
.nav-wordmark { color: var(--text); font-family: 'Bebas Neue', sans-serif; font-size: 24px; letter-spacing: 0.06em; line-height: 1; }
.nav-wordmark span { color: var(--accent); }

.blog-link { position: relative; }
.blog-link::before {
  content: '';
  position: absolute;
  top: -2px;
  right: -6px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.7;
}

.nav-divider {
  width: 1px;
  height: 18px;
  background: var(--border-strong);
}

.lang-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: rgba(255,255,255,0.04);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-muted);
  transition: color 0.2s ease, border-color 0.2s ease, background 0.2s ease;
  cursor: pointer;
}

.nav-brand img { transition: transform 0.3s ease; }
.nav-brand:hover img { transform: rotate(-5deg) scale(1.04); }

.lang-btn:hover {
  color: var(--text);
  border-color: rgba(255,255,255,0.2);
  background: rgba(255,255,255,0.07);
}


.lang-code { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; }

.mobile-nav-item {
  color: rgba(255,255,255,0.35);
  letter-spacing: 0.02em;
  transition: color 0.2s ease;
  cursor: pointer;
}
.mobile-nav-item:hover { color: rgba(255,255,255,0.75); }
.mobile-nav-item--active { color: #fff; }

.mobile-menu-enter-active, .mobile-menu-leave-active { transition: opacity 0.3s ease; }
.mobile-menu-enter-from, .mobile-menu-leave-to { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .glass-nav,
  .nav-brand img,
  .lang-btn,
  .mobile-nav-item,
  .mobile-menu-enter-active,
  .mobile-menu-leave-active {
    transition: none;
  }
}
</style>