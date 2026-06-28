<template>
  <div class="bg-black min-h-screen py-16">
    <HeadNavbar />

    <Card class="max-w-4xl mx-auto my-8 shadow-lg bg-gray-800 border-gray-700">
      <CardHeader class="text-center">
        <CardTitle class="text-2xl font-bold tracking-tight text-yellow-400">{{ t('refund.title') }}</CardTitle>
        <CardDescription class="text-gray-400">{{ t('refund.subtitle') }}</CardDescription>
        <p class="text-sm text-gray-500 pt-1">{{ t('refund.date') }}</p>
      </CardHeader>
      <CardContent>
        <div class="prose prose-lg max-w-none prose-invert text-gray-200 prose-headings:text-white prose-strong:text-white prose-a:text-yellow-400 hover:prose-a:text-yellow-300">
          <h2 class="mt-8 border-b pb-2 border-gray-700 text-yellow-400">{{ t('refund.overview.heading') }}</h2>
          <p>{{ t('refund.overview.p1') }}</p>

          <h2 class="mt-12 border-b pb-2 border-gray-700 text-yellow-400">{{ t('refund.eligibility.heading') }}</h2>
          <p>{{ t('refund.eligibility.p1') }}</p>
          <ul class="list-disc pl-6">
            <li>{{ t('refund.eligibility.item1') }}</li>
            <li>{{ t('refund.eligibility.item2') }}</li>
            <li>{{ t('refund.eligibility.item3') }}</li>
          </ul>

          <h2 class="mt-12 border-b pb-2 border-gray-700 text-yellow-400">{{ t('refund.nonRefundable.heading') }}</h2>
          <p>{{ t('refund.nonRefundable.p1') }}</p>
          <ul class="list-disc pl-6">
            <li>{{ t('refund.nonRefundable.item1') }}</li>
            <li>{{ t('refund.nonRefundable.item2') }}</li>
            <li>{{ t('refund.nonRefundable.item3') }}</li>
          </ul>

          <h2 class="mt-12 border-b pb-2 border-gray-700 text-yellow-400">{{ t('refund.process.heading') }}</h2>
          <p>{{ t('refund.process.p1') }}</p>

          <h2 class="mt-12 border-b pb-2 border-gray-700 text-yellow-400">{{ t('refund.timeline.heading') }}</h2>
          <p>{{ t('refund.timeline.p1') }}</p>

          <h2 class="mt-12 border-b pb-2 border-gray-700 text-yellow-400">{{ t('refund.changes.heading') }}</h2>
          <p>{{ t('refund.changes.p1') }}</p>

          <h2 class="mt-12 border-b pb-2 border-gray-700 text-yellow-400">{{ t('refund.contact.heading') }}</h2>
          <p><a href="https://x.com/PennyJoly" target="_blank">{{ t('refund.contact.p1') }}</a></p>
        </div>
      </CardContent>
    </Card>

    <AppFooter />
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const config = useRuntimeConfig()
const { t } = useI18n()

const canonicalUrl = computed(() => `${config.public.baseUrl || 'https://nuxtpro.com'}/refund`)
const metaTitle = computed(() => `${t('refund.title')} | OpenSource Nuxt SaaS Boilerplate | NuxtPro`)
const metaDescription = computed(() => t('refund.subtitle'))

useHead({
  link: [
    { rel: 'canonical', href: canonicalUrl.value }
  ],
  title: metaTitle,
  meta: [
    {
      name: 'description',
      content: metaDescription
    },
    {
      name: 'keywords',
      content: 'NuxtPro, refund policy, policy, NuxtJS boilerplate, SaaS template'
    }
  ]
})

useSeoMeta({
  title: metaTitle,
  description: metaDescription,
  ogTitle: metaTitle,
  ogDescription: metaDescription,
  ogImage: '/og-image.jpg',
  ogUrl: canonicalUrl,
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: metaTitle,
  twitterDescription: metaDescription,
  twitterSite: config.public.baseUrl || 'https://nuxtpro.com',
  twitterImage: '/twitter-image.jpg'
})
</script>

<style>
body {
  padding-top: 64px;
  background-color: #000;
}

.prose h2 {
  margin-top: theme('margin.12') !important;
  border-bottom-width: 1px;
  padding-bottom: theme('padding.2');
}

.prose h2:first-of-type {
  margin-top: theme('margin.8') !important;
}

.prose .text-muted-foreground {
  color: theme('colors.gray.400') !important;
}

.prose > :first-child {
  margin-top: 0 !important;
}

.prose > :last-child {
  margin-bottom: 0 !important;
}
</style>
