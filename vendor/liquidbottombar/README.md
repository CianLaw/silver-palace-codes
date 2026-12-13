# LiquidBottomBar · 移植说明

- Upstream：https://github.com/CianLaw/LiquidBottomBar
- 参考提交：`b12a6aff01165bf8a5647a1612e3df2ae5124c43`
- 许可：Apache License 2.0（见上游 `LICENSE`）
- 移植文件：本站 `assets/liquid.css`（底栏材质与几何）、`assets/app.js`（选中块位移 / 按压 / 倾斜高光）

## 保留声明（上游 FOR_AI.md §9 要求）

```
// Adapted from compose-miuix-ui example (IosLiquidGlassNavigationBar) — Apache 2.0.
// Behavior mirrored from KernelSU's Miuix floating bottom bar.
```

## 已按源码参数移植

| 上游（Compose） | 本站（Web） |
| --- | --- |
| `containerColor = surfaceContainer.copy(alpha = .4f)` | 中性深色 13% → 6% 渐变，不带品牌色 |
| `highlight alpha .75` + 双光源 `(0.5,-0.3,-0.05)` / `(0.5,0.8,-0.5)` | `::before` 两枚 radial-gradient，主光上缘 + 副光下缘 |
| `blur(4.dp, 4.dp)` + `vibrancy()` | `backdrop-filter: blur(16px) saturate(180%) brightness(1.06)`（4dp ≈ 12px @3x） |
| `padding = 40.dp` 采样外扩 | 背景层 `inset:-40%` 供采样，避免边缘发黑 |
| 胶囊 64dp / 选中块 56dp / 图标 22dp ×1.2 | `--nav-h:64px` / `calc(100% - 8px)` / `22px` + `scale(1.2)` |
| 阴影 `dropShadow(10.dp, alpha .2)` | `0 10px 24px rgba(0,0,0,.28)` |
| 底距 24dp + `navigationBars` | `bottom: calc(16px + env(safe-area-inset-bottom))` |
| 选中块 `spring(1f, 300f)` | `cubic-bezier(.18,1.42,.32,1)` |
| 按压 `scale` + `InnerShadow` | `.press` 整体 `scale(.975)` + `.sel i` 内阴影 |
| `rememberDeviceTilt()` 量化 3° | `deviceorientation` → 3° 量化 → `--light` |

## 无法移植（技术边界，非省略）

- `lens(refractionHeight, refractionAmount)` 依赖 Android RuntimeShader，浏览器无等价 API。
  网页只能做「模糊 + 提色 + 双层高光 + 内侧阴影」，**做不到边缘折射/色散**。
- `miuix-blur` 是 Compose 库，Web 端无依赖可引入，组件本身无法直接运行。
  若需要「真组件」，路径是 Android/Compose（或 Compose Multiplatform 桌面）构建，不是网页。
