import { defineValaxyAddon } from 'valaxy'
import pkg from '../package.json'
import type { FaceOptions } from '../types'

export const addonFace = defineValaxyAddon<FaceOptions>(options => ({
  name: pkg.name,
  enable: options?.enable ?? true,
  options: options ?? {},
}))
