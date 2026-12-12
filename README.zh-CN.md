# Fab Megascans 批量入库

[![version](https://img.shields.io/badge/version-1.1.0-blue)](https://github.com/yanhuifair/chrome-plugin-QuixelMegascans)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

一个 Chrome 扩展（Manifest V3），把 Fab 卖家页里的**免费资源**批量加入你的 Fab 库。主要为 **Quixel Megascans（约 23,000 个资源，2026 年 11 月起全部免费）** 设计，也支持全站免费目录。

[English](README.md)

## 特性

- **只入库免费资源。** 搜索层使用 `is_free=1`，单条再强校验 `price === 0` 的许可证；付费项或价格未知项直接跳过，不对付费 offer 发送任何入库请求。
- **自适应限速。** Fab 每账号约 100 条/分钟；脚本默认 85 条/分钟匀速入库，遇到 429/403 会读取 `Retry-After` 并暂停、降速，而不是把账号跑进锁定。
- **断点续传。** 游标和计数保存在 `chrome.storage.local`；刷新页面或重启浏览器都能接着跑。入库前会先查归属，重复运行不会浪费配额。
- **跟随站点语言。** 13 种语言，面板以 Fab 的 `<html lang>` 为准（不是浏览器界面语言）；在 Fab 里切换语言时面板即时更新。
- **贴合 Fab 视觉。** 使用 Epic Design System 的 `--color-*` 令牌、Inter 字体、6px 圆角和品牌蓝；图标是 Fab 官网 favicon 加深色圆角底。

## 面板预览

![Fab Megascans 批量入库面板](assets/panel.png)

## 安装

本扩展未上架 Chrome 网上应用店，请以「加载已解压的扩展程序」方式安装：

1. 打开 `chrome://extensions`，开启右上角 **开发者模式**。
2. 点击 **加载已解压的扩展程序**，选择本仓库目录。
3. 登录 [fab.com](https://www.fab.com)，再刷新 Fab 标签页。
4. 右下角出现面板，点击 **开始入库**。

请保持 Fab 标签页在前台；后台标签会被 Chrome 降速。

## 使用

| 控件 | 说明 |
| --- | --- |
| 范围 | `Quixel Megascans · 23,000`（默认）或 `全站免费 · 47,000` |
| 速率 | 每分钟入库条数，20–100（默认 85） |
| 开始入库 / 暂停 | 开始、从断点继续，或当前请求完成后暂停 |
| ↺ | 清空进度重新开始（需确认） |
| `–` / `+` | 折叠成 36px 胶囊；按住标题栏可拖动 |

扩展工具栏弹窗显示同样的计数与控制。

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
