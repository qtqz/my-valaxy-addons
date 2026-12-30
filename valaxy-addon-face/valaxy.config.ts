import { defineValaxyConfig } from 'valaxy'
import { faceMarkdownPlugin } from './node/markdown'

export default defineValaxyConfig({
  markdown: {
    config(md) {
      md.use(faceMarkdownPlugin)
    },
  },
})
