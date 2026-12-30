export interface FaceOptions {
  /**
   * 是否启用插件，默认 `true`
   */
  enable?: boolean
  /**
   * 默认尺寸，css 单位，默认 `3.5em`
   */
  defaultSize?: string
  /**
   * 默认后缀名，默认 `png`（不含点）
   */
  defaultSuffix?: string
  /**
   * 表情包目录路径，默认 `/img/face/`。
   * 可以为站内路径（会自动拼接站点 base）或完整 URL。
   */
  path?: string
  /**
   * 按表情包单独指定默认后缀名，例如 `{ mys: 'webp', a: 'jpg' }`。
   * 优先级高于 `defaultSuffix`，低于单次使用时的 `suffix` 与文件名自带后缀。
   */
  suffixes?: Record<string, string>
}

/** 组件支持的图片后缀名 */
export const FACE_IMAGE_EXTENSIONS = [
  'avif',
  'gif',
  'jfif',
  'jpeg',
  'jpg',
  'png',
  'svg',
  'webp',
] as const

export const DEFAULT_FACE_OPTIONS = {
  defaultSize: '3.5em',
  defaultSuffix: 'png',
  path: '/img/face/',
} as const
