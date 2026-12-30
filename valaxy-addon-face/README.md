# valaxy-addon-face

Valaxy 表情包插件，让你在文章中更方便地使用表情包（行内图片表情）。需要自己在本地准备好表情图片资源。

![效果图](./img/faces.webp)

## 安装

```bash
pnpm i valaxy-addon-face
```

### 加载插件

```ts
// valaxy.config.ts
import { defineValaxyConfig } from 'valaxy'
import { addonFace } from 'valaxy-addon-face'

export default defineValaxyConfig({
  addons: [
    addonFace({
      defaultSuffix: 'webp',
    }),
    // 也可以不传配置：
    // 'valaxy-addon-face',
  ],
})
```

### 配置项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enable` | `boolean` | `true` | 是否启用插件 |
| `defaultSize` | `string` | `3.5em` | 全局默认表情高度，支持任意 CSS 长度；也可在单次使用时传 `size` 覆盖 |
| `defaultSuffix` | `string` | `png` | 全局默认后缀名（不含点）；也可在单次使用时传 `suffix` 覆盖 |
| `path` | `string` | `/img/face/` | 表情包目录路径。站内路径会自动补全结尾 `/` 并拼接站点 `base`，也可填写完整 URL |
| `suffixes` | `Record<string, string>` | `{}` | 按表情包单独指定默认后缀名，如 `{ mys: 'webp', a: 'jpg' }` |

支持识别的图片后缀名：`avif`、`gif`、`jfif`、`jpeg`、`jpg`、`png`、`svg`、`webp`（不区分大小写，文件名带 `?query` 或 `#hash` 也能识别）。

后缀解析优先级：单次使用的 `suffix` 属性 > 文件名自带后缀 > `suffixes[表情包名]` > `defaultSuffix` > `png`。

### 准备表情包

需要自己在本地准备好表情图片资源。

```
public
├── img
│   ├── face
│   │   ├── mys（表情包）
│   │   │   ├── 0.png（表情）
│   │   │   ├── 1.png
│   │   │   ├── ...
│   │   ├── n（表情包）
│   │   │   ├── ...
```

- 这里有一些表情包：https://github.com/2X-ercha/Twikoo-Magic
- 使用机器人 `Stickerdownloadbot` 或 `stickerset2packbot` 下载 Telegram 中的贴纸包，如
  - 彩色猫羽 https://t.me/addstickers/AmashiroNatsukiEars_NoWord
  - 小脸猫羽 https://t.me/addstickers/AmashiroNatsukiEars_Twitch
  - nacho https://t.me/addstickers/nachonekodayo
  - https://t.me/addstickers/AmashiroNatsukiNya
- 设法搞到 QQ 里的表情
- 在小云群里找咱要

### 在 Markdown 中使用

表情格式为 `表情包名:表情名[后缀名]`。可以不写后缀名，此时按上面的优先级自动确定。

#### Markdown 语法（推荐）

```md
<!-- 表情（public/img/face/mys/27.png） -->
:face[mys:27]

<!-- 表情（public/img/face/mys/27.gif），尺寸 1.8em -->
:face[mys:27]{size=1.8em suffix=gif}

<!-- 表情（public/img/face/mys/27.webp），文件名自带后缀 -->
:face[mys:27.webp]

<!-- 自定义无障碍描述 -->
:face[mys:27.webp]{alt="猫羽摸鱼"}
```

`{...}` 中的属性均可省略，支持 `size`、`suffix`、`alt`，多个属性以空格分隔。

#### Vue 组件

```vue
<!-- 表情（public/img/face/mys/27.png） -->
<AFace face="mys:27" />

<!-- 表情（public/img/face/mys/27.gif），尺寸 1.8em -->
<AFace face="mys:27" size="1.8em" suffix="gif" />

<!-- 表情（public/img/face/mys/27.webp），文件名自带后缀 -->
<AFace face="mys:27.webp" />

<!-- 自定义无障碍描述 -->
<AFace face="mys:27.webp" alt="猫羽摸鱼" />
```

### 容错与调试

- 当 `face` 为空或格式不正确（缺少冒号、缺表情包名或表情名等）时，组件不会抛错导致整页渲染失败，而是显示 `[表情格式错误]` 占位，并在开发模式下通过控制台给出警告。
- 图片加载失败时显示 `[表情加载失败]` 占位，鼠标悬停可看到原始地址。
- 图片带有 `alt`（默认根据表情名生成，可用 `alt` 属性覆盖）和懒加载属性。
- 组件根节点为 `<span>`，可直接行内嵌入段落而不破坏 HTML 结构。
- 高度通过 CSS 变量 `--v-a-face-height` 控制，未传 `size` 且未配置 `defaultSize` 时不产生内联样式，可直接用 CSS 覆盖 `.v-a-face` 的高度。

### 从旧版本升级

原有 `<AFace face="..." size="..." suffix="..."/>` 写法和 `defaultSize`、`defaultSuffix`、`path` 配置均继续可用，无需修改文章。以下差异可按需关注：

- 组件根节点由 `<div>` 改为 `<span>`，自定义样式若使用 `div.v-a-face` 选择器需改为 `.v-a-face`。
- `face` 格式错误时不再中断整页渲染，改为显示 `[表情格式错误]` 占位并在开发模式警告。
- `path` 会自动补全结尾 `/` 并拼接站点 `base`；若此前把站点 `base` 手动写进了 `path`，请去掉重复的 base 前缀。
- 新增可选的 Markdown 语法 `:face[...]` 与 `suffixes` 配置，不影响原有用法。

