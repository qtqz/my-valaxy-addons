<script lang="ts" setup>
import type { ValaxyAddon } from 'valaxy'
import { useRuntimeConfig } from 'valaxy'
import { computed, ref, watch } from 'vue'
import type { FaceOptions } from '../types'
import { DEFAULT_FACE_OPTIONS, FACE_IMAGE_EXTENSIONS } from '../types'

const props = withDefaults(defineProps<{
  face?: string
  suffix?: string
  size?: string
  alt?: string
}>(), {
  face: '',
})

const runtimeConfig = useRuntimeConfig()
const options = computed<FaceOptions>(() => {
  const addon = runtimeConfig.value.addons?.['valaxy-addon-face'] as ValaxyAddon<FaceOptions> | undefined
  return addon?.options ?? {}
})

const IMAGE_EXT_RE = new RegExp(`\\.(?:${FACE_IMAGE_EXTENSIONS.join('|')})(?:[?#].*)?$`, 'i')
const EXTERNAL_URL_RE = /^(?:[a-z][a-z\d+.-]*:)?\/\//i

function trimSuffix(value?: string) {
  return value?.trim().replace(/^\.+/, '') || ''
}

function normalizePath(value?: string) {
  const path = value?.trim() || DEFAULT_FACE_OPTIONS.path
  if (EXTERNAL_URL_RE.test(path) || path.startsWith('data:'))
    return path.endsWith('/') ? path : `${path}/`
  return path.endsWith('/') ? path : `${path}/`
}

function withBase(url: string) {
  if (EXTERNAL_URL_RE.test(url) || url.startsWith('data:'))
    return url
  const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  return `${normalizedBase}${url.replace(/^\/+/, '')}`
}

interface ParsedFace {
  set?: string
  fileName?: string
  error?: string
}

const parsedFace = computed<ParsedFace>(() => {
  const raw = props.face?.trim() ?? ''
  if (!raw)
    return { error: '缺少 face 参数，格式应为 "表情包:表情名"' }

  const separator = raw.indexOf(':')
  if (separator <= 0 || separator === raw.length - 1)
    return { error: `无效的 face 参数 "${raw}"，格式应为 "表情包:表情名"` }

  const set = raw.slice(0, separator).trim()
  const fileName = raw.slice(separator + 1).trim()
  if (!set || !fileName)
    return { error: `无效的 face 参数 "${raw}"，格式应为 "表情包:表情名"` }
  if (set.includes('/') || set.includes('\\') || set.includes('..') || fileName.includes('..'))
    return { error: `face 参数 "${raw}" 包含非法路径` }

  return { set, fileName }
})

const suffix = computed(() => {
  const explicitSuffix = trimSuffix(props.suffix)
  if (explicitSuffix)
    return explicitSuffix

  const set = parsedFace.value.set
  const packSuffix = set ? trimSuffix(options.value.suffixes?.[set]) : ''
  if (packSuffix)
    return packSuffix

  return trimSuffix(options.value.defaultSuffix) || DEFAULT_FACE_OPTIONS.defaultSuffix
})

const fullPath = computed(() => {
  const { set, fileName, error } = parsedFace.value
  if (error || !set || !fileName)
    return ''

  let resolvedName = fileName
  if (!IMAGE_EXT_RE.test(fileName)) {
    const matched = fileName.match(/^([^?#]+)(.*)$/)
    const name = matched ? matched[1] : fileName
    const trailing = matched ? matched[2] : ''
    resolvedName = `${name}.${suffix.value}${trailing}`
  }

  return withBase(`${normalizePath(options.value.path)}${set}/${resolvedName}`)
})

const altText = computed(() => {
  const customAlt = props.alt?.trim()
  if (customAlt)
    return customAlt
  const { set, fileName } = parsedFace.value
  return set && fileName ? `表情 ${set}:${fileName}` : '表情'
})

const failed = ref(false)
watch(fullPath, () => {
  failed.value = false
})

watch(parsedFace, (value) => {
  const isDev = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV)
  if (isDev && value.error)
    console.warn(`[valaxy-addon-face] ${value.error}`)
}, { immediate: true })

const faceStyle = computed(() => {
  const size = props.size?.trim() || options.value.defaultSize?.trim() || ''
  return size ? { '--v-a-face-height': size } : undefined
})

const fallbackText = computed(() => {
  return parsedFace.value.error ? '[表情格式错误]' : '[表情加载失败]'
})

const fallbackTitle = computed(() => {
  return parsedFace.value.error || fullPath.value
})
</script>

<template>
  <span
    v-if="fullPath && !failed"
    class="v-a-face"
    :style="faceStyle"
  >
    <img
      class="v-a-face-img"
      :src="fullPath"
      :alt="altText"
      loading="lazy"
      decoding="async"
      @error="failed = true"
    >
  </span>
  <span
    v-else
    class="v-a-face v-a-face--fallback"
    :style="faceStyle"
    role="img"
    :aria-label="altText"
    :title="fallbackTitle"
  >
    {{ fallbackText }}
  </span>
</template>

<style lang="scss">
.v-a-face {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--v-a-face-height, 3.5em);
  margin: 1px 2px;
  line-height: 1;
  vertical-align: middle;

  img.v-a-face-img {
    display: inline-block;
    margin: 0;
    max-height: 100%;
    max-width: unset;
  }
}

.v-a-face--fallback {
  padding: 0 0.35em;
  font-size: 0.75em;
  color: var(--va-c-text-2, #888);
  border: 1px dashed currentColor;
  border-radius: 0.25em;
  box-sizing: border-box;
}
</style>
