# Fab Saver

[![version](https://img.shields.io/badge/version-1.1.14-blue)](https://github.com/yanhuifair/chrome-plugin-fab-saver)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

![Fab Saver 面板](assets/panel.jpg)

**Fab Saver** 是一个 Chrome 扩展（Manifest V3），把 Fab 卖家页里的**免费资源**批量加入你的 Fab 库。主要为 **Quixel Megascans（约 23,000 个资源，2026 年 11 月起全部免费）** 设计，也支持全站免费目录。

[English](README.md)

## 特性

- **只入库免费资源（含限时免费）。** 搜索层使用 `is_free=1`，其结果本身就包含限时免费（任何档位当前有效价为 0 即算免费）。单条再读详情强校验：`price === 0`、`priceTier.price === 0`、`discountedPrice === 0` 或折扣 100% 都算免费——限时免费和永久免费一样会被领取。付费项或价格未知项直接跳过，不对付费 offer 发送任何入库请求。完成提示会报告本次领取了多少个限时免费资源。
- **自适应限速。** Fab 每账号约 100 条/分钟；脚本默认 85 条/分钟匀速入库，遇到 429/403 会读取 `Retry-After` 并暂停、降速，而不是把账号跑进锁定。
- **失败自动重试。** 入库失败（网络错误、超时、429 或 5xx）会以指数退避自动重试最多 3 次，临时故障不会被记成永久失败。重试同样遵守限速，且可被暂停/重置中断。
- **手动重试 + 已保存计数。** 失败资源会保留在列表中，面板和弹窗都有「重试失败（N）」按钮可一键重试全部。**已保存**卡片显示你 Fab 库里的资源总数（后台约每 10 分钟自动刷新一次）；进度条仍按当前范围显示。
- **断点续传。** 游标和计数保存在 `chrome.storage.local`；刷新页面或重启浏览器都能接着跑。入库前会先查归属，重复运行不会浪费配额。
- **后台全速运行。** 用一段听不到的静音音频保持标签页"正在播放"，避免 Chrome 对后台定时器降速；切到别的标签页也能全速继续入库。默认开启，可在工具栏弹窗里关闭。关掉 Chrome 会停止，重新打开 Fab 标签页后续跑。
- **跟随站点语言。** 13 种语言，面板以 Fab 的 `<html lang>` 为准（不是浏览器界面语言）；在 Fab 里切换语言时面板即时更新。
- **贴合 Fab 视觉。** 使用 Epic Design System 的 `--color-*` 令牌、Inter 字体、6px 圆角和品牌蓝；图标是 Fab 官网 favicon 加深色圆角底。

## 安装

本扩展未上架 Chrome 网上应用店，请以「加载已解压的扩展程序」方式安装：

1. 打开 `chrome://extensions`，开启右上角 **开发者模式**。
2. 点击 **加载已解压的扩展程序**，选择本仓库目录。
3. 登录 [fab.com](https://www.fab.com)，再刷新 Fab 标签页。
4. 右下角出现面板，点击 **开始入库**。

点击 **开始入库** 后，可放心切到别的标签页或窗口。脚本会播放一段人耳听不到的静音音频，让 Chrome 认为该标签页正在播放、从而不对其定时器降速——入库会在后台保持全速继续。只需保持 Fab 标签页打开且处于登录状态。

## 使用

| 控件 | 说明 |
| --- | --- |
| 范围 | `Quixel Megascans · 23,000`（默认）或 `全站免费 · 47,000` |
| 速率 | 每分钟入库条数，20–100（默认 85） |
| 开始入库 / 暂停 | 开始、从断点继续，或当前请求完成后暂停 |
| ↺ | 清空进度重新开始（需确认） |
| 重试失败（N） | 一键重试所有失败资源；无失败项或运行中时禁用 |
| `–` / `+` | 折叠成 36px 胶囊；按住标题栏可拖动 |
| `×` | 隐藏网页浮窗面板 |
| 在网页中显示面板 | 工具栏弹窗里的开关；取消勾选可隐藏网页浮窗（弹窗始终可用，用来把它切回来） |
| 后台保活 | 工具栏弹窗里的开关；控制静音保活音频的开/关（默认开） |

扩展工具栏弹窗显示同样的计数与控制。隐藏网页面板后，用工具栏弹窗里的「在网页中显示面板」开关即可恢复。

全量 Megascans 在 85 条/分钟下需要约 **4–4.5 小时**。脚本不下载文件，只建立库内授权；之后在 Fab、Bridge 或虚幻引擎中下载。

## 工作原理

所有请求都在已登录的 fab.com 页面上下文中发出，只访问 `https://www.fab.com`，不读取或外传密码、Token。

| 请求 | 用途 |
| --- | --- |
| `GET /i/listings/search?is_free=1&sellers=<publisherId>&count=24&sort_by=…&cursor=…` | 遍历免费目录（先时间降序再升序，规避游标分页提前终止） |
| `GET /i/users/me/listings-states?listing_ids=<最多24个>` | 跳过已拥有的资源 |
| `GET /i/listings/<uid>` | 取 `licenses[].offerId`，只接受 `price === 0` |
| `POST /i/listings/<uid>/add-to-library`（表单字段 `offer_id`） | 204 表示入库成功 |

CSRF 令牌来自 `fab_csrftoken` Cookie（`chrome.cookies` → `document.cookie` → `/i/csrf` 兜底）。`400/409/422` 视为已拥有；单条 `500` 跳过。

> 这些都是未公开的内部接口，Fab 随时可能变更。本项目与 Epic Games / Quixel 无隶属或背书关系，请自行评估风险并遵守 Fab 使用条款。

## 语言

`en`、`zh_CN`、`zh_TW`、`ja`、`ko`、`fr`、`de`、`es`、`pt_BR`、`ru`、`it`、`pl`、`tr`。

弹窗读取内容脚本写入 `storage.fabMegLocale` 的语言，因此同样跟随站点。

## 目录结构

```text
manifest.json      MV3 清单
content.js         扫描 / 查归属 / 入库 / 限速 / 持久化
panel.js           页面内面板（只负责渲染）
popup.html/js      工具栏弹窗
i18n.js            生成的运行时词典（勿手改）
build-locales.py   所有文案的唯一来源，生成 _locales/ 与 i18n.js
_locales/          扩展名称与描述的翻译
icons/             基于 Fab favicon 的图标
```

## 开发

修改 `build-locales.py` 中的文案表，然后重新生成：

```bash
python3 build-locales.py
node --check content.js && node --check panel.js && node --check popup.js && node --check i18n.js
```

修改 `manifest.json` 或任何脚本后，请在 `chrome://extensions` 点击扩展的 **重新加载**，并刷新 Fab 页面。

另见 [CONTRIBUTING.md](CONTRIBUTING.md) 和 [SECURITY.md](SECURITY.md)。

## 赞赏

如果它帮你省下了几个小时，可以请作者喝杯咖啡：

<a href="assets/tip.jpg" target="_blank"><img src="assets/tip.jpg" alt="微信赞赏码" width="220"></a>

## 许可

MIT — 见 [LICENSE](LICENSE)。

Fab、Quixel、Epic Games 是各自所有者的商标。随附图标为 Fab 官方 favicon，权利归原所有者，仅用于标识本扩展所服务的站点。
