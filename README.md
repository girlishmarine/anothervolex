# 爱丽丝庭院 · 不规则异世界 (Alice's Garden)

备用说明与项目结构说明。

## 目录结构

```
AliceGarden3/
├── another.html      # 主页面（年龄门 + 图集 / 商店 / 解密 / 释放压力 / 恶搞吐槽 / 缓存舞台 / 互动）
├── cache-stage.html  # ALICE 缓存舞台（人格副本残骸、系统故障风、黑猫干涉、弹幕）
├── cache-stage.css   # 缓存舞台样式（故障感、赛博、glitch）
├── cache-stage.js    # 缓存舞台逻辑（randomScene、访问记忆、黑猫、弹幕、3 分钟隐藏）
├── main.js           # 前端主逻辑：年龄门、Section 切换、Gallery、解密、释放压力、RPG
├── style.css         # 全局样式（含 another 页、Gallery、商店、解密、RPG）
├── code.gs           # Google Apps Script：Drive 图库扫描与 Web API
└── README.md         # 本说明（备用）
```

## 功能模块

| 模块 | 说明 | 文件 |
|------|------|------|
| 年龄门 | 18+ 确认，通过后进入主区域 | another.html, main.js |
| **主页** | 入口模块，入口卡片进入图集/商店/解密/释放压力/恶搞吐槽/互动，导航栏可返回 | another.html, main.js (initHome), style.css (.home-*) |
| 图集 Gallery | 独立 Section，分类 + 分页 + R18 密码解锁，数据来自 GAS | main.js (Gallery 逻辑), style.css |
| 商店 | 外链 [Shopee 马来西亚店铺](https://shopee.com.my/shop/1063009262)，主 CTA + 可选精选列表（CONFIG.SHOP_FEATURED） | another.html, main.js (initShop), style.css (.shop-*) |
| 解密游戏 | 多关谜题，输入答案过关；含 R18 关卡（密码解锁） | another.html, main.js (initPuzzle), style.css (.puzzle-*) |
| **释放压力游戏** | 戳泡泡放松，点击泡泡即破，计数 + 清零 | another.html, main.js (initStress), style.css (.stress-*) |
| **恶搞吹牛吐槽** | 分类（全部/吹牛/吐槽/恶搞）随机来一句，纯娱乐 | another.html, main.js (initRoast), style.css (.roast-*) |
| **缓存舞台** | ALICE 残骸人格副本页：状态栏、随机场景、黑猫干涉、弹幕、访问记忆、3 分钟 SYSTEM RECOVERY FAILED | cache-stage.html, cache-stage.js, cache-stage.css |
| 互动 | RPG 冒险（方向键移动、对话、R18 剧情解锁） | another.html, main.js (initInteraction), style.css (.rpg-*) |

## 使用方式

1. **本地**：用浏览器直接打开 `another.html`，或通过本地服务器（如 `npx serve .`）访问。
2. **图集数据**：需部署 `code.gs` 为 Google Apps Script Web 应用，并在 `main.js` 中配置 `CONFIG.WEB_APP_URL`、`REFRESH_TOKEN`、`R18_PASSWORD`。
3. **扩展**：在 `main.js` 中实现 `initShop`、`initPuzzle`、`initInteraction`，在 `another.html` 中对应 Section 内增加 DOM，在 `style.css` 中补充样式。

## 维护说明

- **改样式**：统一在 `style.css` 中按注释分区修改（another 页、Gallery、商店、解密、释放压力、互动等）。
- **改逻辑**：入口与 Section 切换在 `main.js`；Gallery、释放压力等集中在一处，便于后续按需拆分。
- **改结构**：导航与各 Section 在 `another.html` 中按 `data-section` 与 `main.js` 的 `showSection()` 对应。

## 商店实施策划

- **方式**：本站不托管交易，商店模块作为**外链入口**，跳转至你的 [Shopee 马来西亚店铺](https://shopee.com.my/shop/1063009262)。
- **当前实现**：
  - 商店 Section 内说明文案 + **「前往 Shopee 店铺」** 按钮（`CONFIG.SHOPEE_STORE_URL`）。
  - **精选区块**：在 `main.js` 的 `CONFIG.SHOP_FEATURED` 中配置 `{ title, url, image?, price? }` 数组，即可在页面展示精选商品卡片，点击跳转对应商品页或店铺。
- **可选扩展**：
  - 精选数据改为从 GAS/JSON 拉取，便于后台维护。
  - 多店铺/多站点：在 CONFIG 中增加店铺列表，商店页展示多个 CTA 或 Tab。

---

*README 备用，随项目迭代可更新。*
