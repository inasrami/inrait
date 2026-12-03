<template>
  <div style="background: var(--bg);">
    <SiteLoader />
    <ScrollProgress v-if="!isAdminRoute" />
    <AppNav v-if="!isAdminRoute" />

    <RouterView v-slot="{ Component, route: page }">
      <Transition name="page" mode="out-in">
        <!-- Cache the contact form only while the visitor is in the enquiry or its privacy policy. -->
        <KeepAlive :include="page.name === 'contact' || page.name === 'privacy' ? 'Contact' : []">
          <component :is="Component" :key="['contact', 'services'].includes(page.name) ? page.name : page.fullPath" />
        </KeepAlive>
      </Transition>
    </RouterView>

    <AppFooter v-if="!isAdminRoute" />
    <CookieBanner v-if="!isAdminRoute" />
    <WhatsAppButton v-if="!isAdminRoute" />
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useHead } from '@unhead/vue'
import { RouterView, useRoute } from 'vue-router'
import { useLanguage } from './composables/useLanguage.js'
import SiteLoader     from './components/SiteLoader.vue'
import AppNav         from './components/AppNav.vue'
import ScrollProgress from './components/ScrollProgress.vue'
import AppFooter      from './components/AppFooter.vue'
import CookieBanner   from './components/CookieBanner.vue'
import WhatsAppButton from './components/WhatsappButton.vue'
import { useScrollScenes } from './composables/useScrollScenes.js'

const route = useRoute()
// Back-office pages are full screen - no public nav, footer, cookie banner or chat button
const isAdminRoute = computed(() => route.path === '/admin' || route.path.startsWith('/admin/'))
const { setLang, lang } = useLanguage()

useScrollScenes()

useHead({ htmlAttrs: { lang: computed(() => lang.value) } })

watch(() => route.path, (path) => {
  setLang(path === '/bg' || path.startsWith('/bg/') ? 'bg' : 'en')
}, { immediate: true })
</script>