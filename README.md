# My Museum

My Museum 是一款用于记录个人经历的 Web App。它以“展馆”为核心组织信息，把展馆名称、字段、统计方式、主题和语言等配置尽可能交还给用户。

- 在线体验：[https://my-museum.pages.dev/](https://my-museum.pages.dev/)
- 当前版本：V2.0.1
- 运行方式：静态 Web App / PWA
- 数据存储：设备本地存储，不上传到云端

## 核心功能

- 创建电影、地点、书籍或完全自定义的展馆
- 自定义条目字段、必填项和首页计数文案
- 自定义数量、热力图、标签云、时间线和 Top 统计
- 按标签、标题、年份、发生时间等字段筛选和搜索
- 支持中英文界面以及预设、自定义主题
- 将单个展馆导出为 JSON，并在其他设备中导入
- 安装为 PWA，支持离线访问和后续自动更新
- 使用 IndexedDB 保存数据，并提供 localStorage 回退

## 1. 主页展馆

主页会展示各个展馆。每张展馆卡片包含已录入条目的总数、出现频率最高的三个标签，以及最近三个月新增条目的热力图。展馆名称和统计方式都可以修改。

<p align="center">
  <img src="readme/images/home-gallery-card.png" alt="主页中的电影展馆卡片" width="720">
</p>

## 2. 展馆档案与统计

进入展馆后，档案页会对已有条目进行统计。通过右上角的“编辑统计”可以选择启用或关闭不同的统计卡片。

<p align="center">
  <img src="readme/images/gallery-dashboard.png" alt="展馆档案统计页面" width="620">
</p>

<p align="center">
  <img src="readme/images/statistics-settings.png" alt="统计卡片开关设置" width="620">
</p>

标签云会按照使用频次排列。单击某个标签可以筛选所有相关条目；搜索栏支持关键词搜索，并可以从左侧下拉菜单切换标题、导演、年份、发生时间和备注等字段。年份格式示例：`2026-08`。右侧加号用于添加新条目。

<p align="center">
  <img src="readme/images/tag-search.png" alt="标签云和条目搜索" width="620">
  <br>
  <img src="readme/images/search-fields.png" alt="可搜索字段列表" width="120">
</p>

## 3. 新建展馆

展馆名称可以自定义，例如“餐厅”。“首页计数文案”用于控制主页计数后面的文字，例如将其设置为“家吃过”后，主页会显示“5 家吃过”。目前提供多种内置图标。

<p align="center">
  <img src="readme/images/create-gallery-basic.png" alt="新建展馆的名称、计数文案和图标设置" width="620">
  <br>
  <img src="readme/images/gallery-count-preview.png" alt="首页计数文案预览" width="120">
</p>

模板可以选择电影、地点、书籍、通用或自定义。模板中的字段名称均可修改，例如把“标题”改为“餐馆”，把“发生时间”改为“品尝时间”。字段可以设置为必填，也可以新增或删除；即使创建时没有配置完整，之后仍可通过展馆右上角的铅笔按钮继续编辑。

<p align="center">
  <img src="readme/images/gallery-template-fields.png" alt="展馆模板与自定义字段设置" width="620">
</p>

统计卡片同样支持开关和自定义名称。例如，可以把“数量合计”改成“餐馆总数”，并使用“自定义 Top”统计最常出现的餐馆或就餐地段。

<p align="center">
  <img src="readme/images/statistics-customization.png" alt="自定义展馆统计卡片" width="620">
</p>

## 4. 新建与管理条目

新建展馆后即可添加条目。表单会采用展馆中配置的字段名称、类型和必填规则。标签输入支持按 Enter 创建多个标签，填写所有必填项后即可保存。

<p align="center">
  <img src="readme/images/create-entry-form.png" alt="新建条目表单" width="620">
</p>

保存后的条目会出现在展馆档案中。点击条目可以查看或编辑；在条目上向左滑动，可以直接显示编辑和删除操作。

<p align="center">
  <img src="readme/images/entry-overview.png" alt="包含新条目的展馆档案" width="520">
</p>

<p align="center">
  <img src="readme/images/swipe-actions.png" alt="条目左滑后的编辑和删除操作" width="620">
</p>

## 5. 设置

设置页面支持中英文切换、预设主题和自定义主题，底部会显示当前程序版本。由于应用以 PWA 形式运行，只要设备联网并重新打开应用，即可获取后续版本更新。

<p align="center">
  <img src="readme/images/settings.png" alt="语言、主题和版本设置" width="620">
</p>

## 6. 展馆导出与导入

进入展馆后，点击右上角的三点菜单，可以导出、导入或编辑展馆。导出文件采用 JSON 格式，其中包含展馆结构和全部条目信息，可用于设备间同步、备份和后续功能；导入时选择对应的 JSON 文件即可恢复展馆。

<p align="center">
  <img src="readme/images/export-import.png" alt="展馆导出、导入和编辑菜单" width="620">
</p>

## 7. 安装为 PWA

在手机浏览器中打开 [My Museum](https://my-museum.pages.dev/)，然后将网页添加到主屏幕，即可像普通 App 一样启动。

在 iPhone 上：

1. 使用 Safari 打开在线地址。
2. 点击底部的“分享”按钮。
3. 选择“添加到主屏幕”。
4. 确认名称并点击“添加”。

后续升级不需要删除或重新安装。联网打开应用后，新的静态资源会由 Service Worker 自动获取。

## 数据与隐私

My Museum 的展馆和条目数据保存在当前设备的浏览器存储中，不会上传到 Cloudflare 或其他云端服务器。除非用户主动导出 JSON 文件，否则服务器只负责提供 HTML、JavaScript、图标和 PWA 清单等静态资源。

> 浏览器数据不是云备份。更换设备、清除网站数据或卸载相关浏览器前，请先使用展馆导出功能保存 JSON 备份。

## 项目结构

```text
.
├── index.html              # Web App 主入口
├── storage.js              # IndexedDB 与 localStorage 持久化
├── sw.js                   # Service Worker 与离线缓存
├── manifest.webmanifest    # PWA 清单
├── icons/                  # 应用图标
├── version/                # 版本化 HTML 源文件
├── readme/images/          # README 截图
└── tests/                  # PWA 结构测试
```

## 本地运行

直接使用静态文件服务器即可运行项目。例如在项目根目录执行：

```bash
python -m http.server 8000
```

然后访问 [http://localhost:8000/](http://localhost:8000/)。PWA 的 Service Worker 需要通过 HTTP 或 HTTPS 加载，因此不建议直接使用 `file://` 打开 `index.html`。

## 使用思路

My Museum 不仅可以记录电影、书籍、地点或餐厅，也可以通过自定义字段与统计卡片扩展为其他个人经历收藏、清单、观察记录和计划工具。
