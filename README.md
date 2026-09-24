# My Museum

My Museum 是一个面向手机的个人记录 Web App。它把内容组织为“展馆（Collection）→ 条目（Entry）”，适合记录电影、书籍、旅行、餐厅和其他个人收藏。应用使用静态 HTML、CSS 和原生 JavaScript 构建，可安装为 PWA，并支持离线打开。

- 当前源码版本：**V2.4.4**
- 在线体验：[my-museum.pages.dev](https://my-museum.pages.dev/)
- GitHub：[ZYiChao1314/my-museum](https://github.com/ZYiChao1314/my-museum)
- 运行方式：静态文件托管，无需应用服务器、编译步骤或运行时第三方库

## 功能

- 创建电影、书籍、地点、旅行或完全自定义的展馆；编辑字段、必填规则、图标和统计卡片。
- 记录文本、数字、日期、评分、标签、图片、音频和备注等类型的条目。
- 使用数量统计、热力图、标签云、时间线和 Top 排名整理展馆内容；按字段、标签和关键词搜索。
- 支持中文和英文界面、预设及自定义主题、展馆排序、条目快捷操作和最近 30 天回收站。
- 将一个或多个展馆导出为 JSON 备份，也可以批量导入或替换展馆。
- 安装到手机主屏幕；Service Worker 缓存应用外壳，断网时仍可打开已缓存的应用。
- 内置交互式使用指南，介绍建馆、录入、搜索、手势和数据备份。

## 应用截图

以下截图展示功能页面；新安装时主页为空，交互指南会用独立示例讲解操作。

<p align="center">
  <img src="readme/images/home-gallery-card.png" alt="主页展馆卡片" width="700">
</p>

<p align="center">
  <img src="readme/images/gallery-dashboard.png" alt="展馆统计页面" width="600">
  <img src="readme/images/create-entry-form.png" alt="新建条目表单" width="600">
</p>

<p align="center">
  <img src="readme/images/export-import.png" alt="展馆数据导入和导出" width="600">
  <img src="readme/images/settings.png" alt="语言和主题设置" width="600">
</p>

## 技术方案

应用不使用前端框架或打包器。主页 `index.html` 包含界面样式、页面结构、交互逻辑和数据模型；独立的 `storage.js` 处理持久化；`sw.js` 负责应用外壳缓存和离线回退。

```mermaid
flowchart TD
  A[浏览器加载 index.html] --> B[界面与业务逻辑]
  B --> C[storage.js]
  C --> D[IndexedDB: myMuseum / appState / current]
  C -. IndexedDB 不可用 .-> E[localStorage 回退]
  F[sw.js] --> G[缓存 HTML、存储模块、清单和图标]
  F -. 离线导航 .-> A
```

### 数据持久化

- 首选 IndexedDB，数据库名为 `myMuseum`，版本为 `1`，对象仓库为 `appState`，当前应用快照键为 `current`。
- 如果 IndexedDB 不可用或读写失败，则回退到 localStorage，键名为 `myMuseum.appState.v1`。
- 应用请求浏览器持久化存储权限，但浏览器是否授予由浏览器决定。
- 新安装时不预置展馆或条目；交互指南中的旅行内容只用于功能演示，不会写入真实展馆。
- 展馆和条目保存在当前浏览器、当前站点来源下，不会自动同步到云端。JSON 导出是用户主动触发的备份机制；更换设备或清除浏览器站点数据前应先导出。
- 每台设备或浏览器的本地数据相互独立。相同应用换了域名也会得到不同的浏览器存储空间。

### 离线与安装

`manifest.webmanifest` 定义应用名称、启动地址、显示模式和图标。`sw.js` 预缓存主页、存储模块、清单和 PNG 图标；同源导航采用网络优先并在网络不可用时返回已缓存主页，其余同源 GET 请求采用缓存优先。新版本通过更新 Service Worker 缓存名发布。

## 仓库结构

```text
.
├── index.html                 # V2.4.4 应用入口、界面和业务逻辑
├── storage.js                 # IndexedDB 与 localStorage 持久化
├── sw.js                      # PWA 预缓存、更新和离线回退
├── manifest.webmanifest       # PWA 名称、启动模式和图标配置
├── icons/                     # 运行时图标和 SVG 源图
├── version/2.4.4.html         # 当前发布版的独立 HTML 快照
├── readme/images/             # README 使用的界面截图
└── tests/pwa.test.mjs         # PWA 结构和存储回退检查
```

版本目录只发布最新的 `2.4.4.html` 快照；本地保留的旧版本副本不会进入 Git 提交。`version/2.4.4.html` 与根目录的 `index.html` 内容一致。

## 本地搭建与运行

### 环境

- 任意近期桌面或移动浏览器。安装和离线功能需要支持 Service Worker、Web App Manifest 和 IndexedDB 的浏览器。
- 本地静态服务器。Python 3 可用于启动；运行结构检查需要 Node.js 18 或更新版本。
- 应用运行本身不需要 `npm install`，没有构建依赖，也没有后端服务或数据库服务。

### 启动

在仓库根目录运行静态 HTTP 服务器：

**Windows PowerShell**

```powershell
py -m http.server 8000
```

**macOS / Linux**

```bash
python3 -m http.server 8000
```

然后在浏览器打开 <http://localhost:8000/>。请通过 `localhost` 或 HTTPS 访问，不要用 `file://` 直接打开 HTML：Service Worker 需要安全上下文。

### 运行现有检查

```bash
node --test tests/pwa.test.mjs
```

检查覆盖移动端根页面结构、PWA 清单引用、清单启动配置、localStorage 回退读写和 Service Worker 静态资源清单。它是轻量结构检查，不替代真实手机、浏览器交互或 IndexedDB 各浏览器兼容性验证。

## 发布与版本更新

### 更新版本

1. 修改 `index.html` 中的应用版本、版本说明和功能代码。
2. 确认 `manifest.webmanifest` 与图标路径仍正确。
3. 如果缓存的应用外壳有变化，更新 `sw.js` 的 `CACHE_NAME`，确保客户端创建新的缓存。
4. 将新的入口复制为 `version/<版本号>.html`；公开仓库只保留当前版本快照，并确保快照与 `index.html` 一致。
5. 在本地启动 HTTP 服务确认入口正常，并运行上面的 Node 检查。

旧版用户数据由浏览器中的 IndexedDB/localStorage 保存。升级时不要更改数据库名、存储键或快照格式，除非同时实现兼容迁移；清理浏览器站点数据会删除用户记录。

### GitHub Pages

可在 GitHub 仓库的 **Settings → Pages** 中选择从 `main` 分支的根目录发布。项目是静态站点，没有构建命令。启用后，GitHub 会提供该仓库对应的 `github.io` 地址。

### Cloudflare Pages

使用 Cloudflare Pages 时，先在本机运行 `npx wrangler login`；首次创建项目时再运行 `npx wrangler pages project create` 并按提示设置项目名和生产分支。已有项目可跳过创建步骤。下面先准备只含运行时文件的发布目录，再上传：

```powershell
$site = ".\deploy"
New-Item -ItemType Directory -Force "$site\icons" | Out-Null
Copy-Item index.html, storage.js, sw.js, manifest.webmanifest -Destination $site
Copy-Item icons\icon-192.png, icons\icon-512.png -Destination "$site\icons"
npx wrangler pages deploy .\deploy --project-name my-museum --branch main
```

发布目录只需要入口、存储模块、Service Worker、PWA 清单和两个运行时图标，不会把 README 截图、版本归档和测试目录上传到 Pages。更多 Direct Upload 选项见 [Cloudflare Pages 文档](https://developers.cloudflare.com/pages/get-started/direct-upload/)，`pages deploy` 参数见[官方命令参考](https://developers.cloudflare.com/workers/wrangler/commands/pages/)。不要把 API Token、Account ID 或 `wrangler` 本地状态写进仓库；若设置 GitHub Actions 自动部署，应将必要凭据存放在 GitHub Actions Secrets 中。

## 隐私与敏感信息

- 仓库发布的是应用代码和静态截图，不包含用户浏览器里的 IndexedDB 数据，也不包含 JSON 备份文件。
- 应用不要求云端数据库、账户、应用 API 密钥或服务器环境变量；托管服务只需提供静态文件。
- `.gitignore` 排除环境配置、常见私钥格式、本地数据库文件、Cloudflare 本地状态和生成的部署目录，并限制公开版本目录只包含最新快照。
- 请勿将从应用导出的个人备份、`.env` 文件、访问令牌、私钥或包含个人记录的截图提交到公开仓库。
- 本仓库目前没有声明开源许可证。公开可见不等于授予任意复制、修改或再发布的许可；如需明确授权，请另行选择并添加许可证。

## 使用许可与反馈

可通过 [GitHub Issues](https://github.com/ZYiChao1314/my-museum/issues) 报告问题或提出建议。许可证尚未添加，使用和再发布前请先确认权利要求。
