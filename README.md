# 影视学习库 PWA

这是一个用于学习的合法影视网页原型，包含 PWA 安装、移动端导航、播放进度、收藏、历史、自定义合法数据源、本地 JSON 导入、直播源管理和短剧分类等功能。

## 已实现功能

- 移动端首页、分类筛选、搜索、推荐网格、榜单和续播条。
- 播放页、恢复播放进度、收藏、观看历史、清空历史。
- 自定义 JSON 数据源：
  - 添加、编辑、删除、刷新、分组、启停和测试连接。
  - 长按复制接口地址、左滑删除。
  - 支持自定义列表路径、字段名、分页参数和分页上限。
  - 支持本地 JSON 文件导入、替换原源、重新导入同一文件。
  - 支持常见 `vod_play_from` / `vod_play_url` 的 `$$$` 多线路格式。
  - 失败时区分超时、HTTP 状态、JSON 解析、列表路径、混合内容、离线和 CORS 等问题。
  - 失败源会显示“!”诊断按钮，可复制地址、页面协议、网络状态、错误信息和排查建议。
- TVBox 配置导入与站点索引：支持直接解析 `sites`，也支持 `urls` 形式的配置索引并继续读取二级配置；区分标准 JSON 接口、可搜索站点和浏览器无法执行的 Jar/Spider 站点，支持站点启停、分类、筛选、分页、搜索、详情、线路/分集解析、播放和子配置失败诊断。
- TVBox 自动化预检与聚合：配置加载后可并发批量探测列表、详情、线路和分集，按 `playable`、`list_ok`、`list_only`、`empty`、`error`、`unsupported` 等状态分类；支持健康筛选、错误原因查看、诊断 JSON 导出、多站聚合搜索、健康源首页聚合、电影/电视剧/综艺/动漫/纪录片/短剧分类自动聚合和自动聚合开关。
- 直播频道添加、编辑、删除和播放。
- 短剧分类页、个人统计、搜索历史、主题切换、备份导出与恢复。
- PWA manifest、图标、Service Worker 离线缓存。
- Android Chrome 可安装到桌面；iOS Safari 可通过“添加到主屏幕”使用。

## 安卓底部按钮修复

底部导航已改为固定安全区布局，并通过事件委托兼容按钮内 SVG、文字和触控区域：

1. 底部栏使用 `position:fixed`、`bottom:0`、`max-width:580px` 和 `env(safe-area-inset-bottom)`。
2. 每个导航按钮保留独立触控区域，内部图标和文字不会拦截点击。
3. 全局点击事件通过 `closest('[data-action],[data-route]')` 识别按钮。
4. 播放页、弹层、遮罩、续播条和 Toast 均为底部导航预留空间。
5. Service Worker 对导航请求采用网络优先策略，避免更新后仍命中旧页面缓存。

如果真机仍然点不动，优先检查：是否有浏览器扩展、悬浮球、透明遮罩、旧缓存页面，以及是否通过 `file://` 直接打开。

## 手机测试方法

### 方式一：同一 Wi-Fi 局域网测试

在项目目录执行：

```bash
python3 -m http.server 8080
```

电脑查看局域网 IP，例如 `192.168.1.10`，手机访问：

```text
http://192.168.1.10:8080/
```

Android Chrome 通常可以安装 PWA；iOS Safari 可以打开页面，但 Service Worker、离线缓存和部分安装能力在局域网 HTTP 下可能受限。

### 方式二：部署到 HTTPS

PWA 的 Service Worker、离线缓存和完整安装能力建议在 HTTPS 域名下使用。可以部署到 GitHub Pages、Cloudflare Pages、Netlify、Vercel 或自己的 HTTPS 服务器。

### iPhone 安装

1. 使用 Safari 打开 HTTPS 地址。
2. 点击底部分享按钮。
3. 选择“添加到主屏幕”。
4. 从主屏幕图标进入，而不是在 Safari 标签页中使用。

注意：iPhone 不能用 Chrome 完成完整的“添加到主屏幕”，需要使用 Safari。

## TVBox 配置适配与自动化预检

系统支持导入 `sites` 结构的 TVBox 配置，但只适配浏览器可直接请求的标准 CMS/JSON/XML 接口。

### 导入与二级索引

1. 在“我的 → TVBox 站点管理”中点击“导入本地 JSON”，选择 `ofind-merged-https.json` 或 `ofind-tvbox-standard-https.json`；也可以在“仓库管理 → 添加”中选择类型为 `TVBox 配置文件（站点索引）`。
2. 也可以导入 `source-tools/tvbox-configs.json`，或直接导入包含 `sites` 或 `urls` 的配置 JSON；`{ "data": { "sites": [...] } }`、`{ "data": { "urls": [...] } }` 等包装结构会在限定层级内自动解包。识别会结合 `name`、`api`、`key`、`type`、`url` 等 TVBox 特征，避免把普通影片列表里的播放地址 `urls` 误判成 TVBox 索引。
3. 如果是 `{ "urls": [...] }` 索引，系统会继续读取每个子配置。某个子配置失败时，只要还有成功子配置，源状态会显示为“部分可用”，并可在 TVBox 页面展开“子配置状态”查看原始地址、实际访问地址和错误。
4. 对 HTTPS 页面中的 HTTP 子配置，系统会在原地址失败后尝试将协议升级为 HTTPS；只有目标域名本身支持 HTTPS 且允许跨域时才会成功。
5. 支持本地 TVBox 配置文件导入；带 `//` 注释、尾逗号等常见 JSONC 写法会先做容错处理。
6. `type=1` 的 JSON CMS 站点可尝试适配；`type=0` XML 站点支持列表、分类、筛选、搜索、详情和线路解析；`csp_*`、`.jar/.js`、本地服务和加密接口会标记为不支持，不会伪装成可播放站点。

### 批量预检与健康状态

TVBox 配置解析成功、站点接口可访问、列表可解析、详情可解析、播放线路可解析是五个不同层次。系统会在导入或配置刷新后并发探测，并把结果分为：

- `playable`：列表、详情、至少一条可解析线路/集数均通过。
- `list_ok`：列表请求成功，但尚未完成详情深检。
- `list_only`：列表成功，但详情、线路或播放地址不可用。
- `empty`：请求成功，但列表为空。
- `error`：网络、超时、HTTP 状态、JSON/XML 解析、CORS、混合内容等失败。
- `unsupported`：Jar、Spider、JS、加密、本地服务或其他纯网页无法执行的类型。
- `unknown`：尚未检测；`checking` 仅作为检测中的临时状态，不持久化。

健康预检支持并发控制、取消、进度显示、失败原因汇总、按状态筛选、按成功率或名称排序，以及把完整诊断结果导出为 JSON。已连接但未通过详情/线路深检的站点不会被标记为“可播放”。

### 聚合搜索与首页聚合

在“我的 → 数据与存储”中可以分别开启：

- **自动批量预检 TVBox**：配置加载后自动探测列表、详情和线路。
- **搜索时聚合 TVBox**：全局搜索并发查询已启用的健康源，并把 TVBox 结果与本地结果按影片 ID 去重后展示。
- **首页自动聚合健康源**：只取少量健康站点的首页内容，不批量抓取全库；聚合过程中会显示当前进度，完成后可在 TVBox 首页和首页聚合区域查看卡片。

聚合搜索和首页聚合都有运行锁、请求令牌、路由保护和失败统计，避免旧请求覆盖新结果、重复点击或切换页面后错误刷新。

### 顶部大类自动聚合

切换到电影、电视剧、综艺、动漫、纪录片或短剧时，应用会从已启用且可网页适配的标准 JSON/XML 站点中选择候选源：

1. 先读取站点 `ac=list` 分类，或复用已经加载的分类缓存。
2. 用“精确匹配、大类规则、包含关系”打分，把源分类如“动作电影”“国产剧”“动漫电影”“微短剧”映射到顶部大类。
3. 并发请求该分类的列表和后续分页，按标题、年份去重，并写入 `globalCategory`。
4. 加载中、空结果、部分失败、全部失败、无匹配分类和分页追加均有独立状态；空结果或失败结果也会在当前会话内短期缓存，避免渲染循环。
5. 可在“我的 → 数据与存储 → 分类页自动聚合 TVBox”关闭该行为；用户仍可点击“重试”或“聚合 TVBox 分类”手动强制刷新。

该功能只请求浏览器可直接访问的标准 CMS 接口。Jar、Spider、JS、加密、特殊签名、强 CORS 拦截或需要 Cookie/请求头的接口仍不能仅靠静态页面运行。

### 列表、筛选与分页

标准站点会尝试调用：

- `ac=list` 获取分类；
- `ac=videolist&t=分类&pg=页码` 获取列表；
- `ac=detail&wd=关键词&pg=页码` 搜索，失败时回退 `ac=videolist&wd=...`；
- `ac=detail&ids=影片ID` 获取详情和播放地址，失败时回退 `ac=videolist&ids=...`；
- 筛选参数同时写入 `f` JSON 字符串和顶层筛选 key/value，分类值写入 `t`。
- 站点 API 支持 `/api/list` 这类相对地址；封面支持 `http(s)`、`data:image/...` 和 `blob:` 地址。

分页优先读取显式 `pagecount`，其次用 `total`、`limit`、`page_size`、`pagesize` 计算；缺少分页字段时，只有本页至少返回 20 条才保守推断可能存在下一页。追加空页后会停止翻页，避免无限请求。

### 限制与代理

- `csp_*`、`.jar`、本地服务、加密签名、登录鉴权或需要特殊请求头的站点，不能在纯静态网页中直接执行。若要继续适配，只能使用你自己的代理、Serverless/Edge Function 或专门适配层；这些都不是本应用运行的前置条件，也不要求为了使用本应用长期开机一台服务器。
- 若接口在服务端可打开、但浏览器报 `Failed to fetch`，可在“我的 → 数据与存储 → CORS 代理前缀”中填写你自己的 HTTPS 代理地址。代理仅用于你拥有或已获授权的数据源，且代理服务必须做域名白名单、鉴权和速率限制。
- 代理示例只负责 JSON/GET 转发，不负责 HLS 分片、视频流、防盗链 Referer、鉴权头或 Cookie 注入；播放地址和分片仍需目标服务器允许跨域或由授权的流媒体代理转发。
- TVBox 配置中的 `lives`、`parses` 不会自动变成影片列表；直播源仍可在“直播”模块单独导入 M3U/M3U8。

## 数据源显示 `Failed to fetch` 怎么办

`Failed to fetch` 通常不是影片字段解析错误，而是浏览器没有成功读取远程地址。按以下顺序排查：

1. **先在手机浏览器直接打开接口 URL**
   - 如果浏览器也打不开：地址错误、服务器不可达、网络拦截或证书问题。
   - 如果浏览器能打开，但应用失败：大概率是 CORS 跨域限制、HTTPS 混合内容或浏览器拦截。

2. **检查协议**
   - 页面是 HTTPS 时，不能直接请求 `http://` 接口；请改用 HTTPS 地址。
   - 页面是 `http://` 局域网地址时，部分浏览器对证书和混合内容的策略不同。

3. **检查接口响应**
   - 响应必须是 JSON，不能是登录页、HTML 错误页、验证码页或被网关拦截的页面。
   - 接口需要返回允许浏览器读取的 CORS 响应头，例如 `Access-Control-Allow-Origin`。

4. **检查字段映射**
   - 如果请求成功但提示“没有可识别的影片”，再检查列表路径、标题字段、视频字段、分集格式和线路格式。
   - 常见苹果 CMS 风格数据可直接使用 `vod_play_from`、`vod_play_url`，应用会尝试按 `$$$` 拆分线路、按 `#` 拆分剧集、按 `$` 拆分名称和地址。

5. **自托管合法代理**
   - 只有在你拥有或已获得授权、且能控制服务端时，才建议部署自己的代理。
   - 不要使用来路不明的公共代理，也不要用代理绕过版权保护、登录鉴权或网站访问控制。

一个最小 Node.js 20+ 学习代理示例如下，仅允许访问你自己配置的主机：

```bash
# 复制 proxy-example.mjs 后，用环境变量配置允许的主机后缀；多个域名用英文逗号分隔
ALLOWED_HOSTS=example.com,api.example.com PORT=8787 node proxy-example.mjs
```

完整实现见项目根目录的 `proxy-example.mjs`。它默认只允许 `ofind.cn`、`localhost` 和 `127.0.0.1`，其他合法数据源必须通过 `ALLOWED_HOSTS` 显式加入白名单；支持 `*.example.com` 形式的后缀匹配。

应用中的接口地址可填写为：

```text
https://你的代理域名/?url=https%3A%2F%2Fexample.com%2Flist.json
```

代理服务应只转发你自己的合法数据源，并建议增加鉴权、速率限制、日志脱敏和 HTTPS 部署。

## 合法 JSON 数据源结构

```json
{
  "data": [
    {
      "id": "1",
      "title": "你的合法影片",
      "videoUrl": "https://你的授权视频地址.mp4",
      "cover": "https://你的封面地址.jpg",
      "desc": "简介",
      "year": 2026,
      "type": "电影",
      "rating": 8.0
    }
  ]
}
```

如果你的接口字段不同，可在“仓库管理 → 添加”中修改：

- 列表路径：`data`
- 标题字段：`title`
- 视频字段：`videoUrl`
- 封面字段：`cover`
- 类型字段：`type`
- 年份字段：`year`
- 评分字段：`rating`
- 简介字段：`desc`
- 分集字段：`episodes`
- 线路字段：`lines`

接口需要允许跨域访问，或由你自己的服务端反向代理。

## 合规边界

本项目不内置、不提供、不解析任何盗版影视站点、资源库、网盘资源、解析接口或绕过版权保护的播放线路。请只导入你拥有版权、已获得授权、公开测试或允许自行播放的视频地址。

截图中的第三方站点名称、线路名称和资源地址没有被内置为默认数据源。

## GitHub Pages 部署

完整操作见 [DEPLOY.md](./DEPLOY.md)。简要流程：

1. 新建仓库，将 `index.html`、`sw.js`、`manifest.webmanifest`、`icons/`、`.nojekyll` 等文件放在仓库根目录。
2. 进入 `Settings → Pages`，选择 `Deploy from a branch`、`main`、`/root`。
3. 使用 `https://用户名.github.io/仓库名/` 访问。
4. 安卓用 Chrome/Edge 安装，iPhone 用 Safari“添加到主屏幕”。
5. 测试完成后可关闭 Pages 或删除仓库。

注意：GitHub Free 的 Pages 通常要求仓库为 Public；Private 仓库发布 Pages 需要 GitHub Pro、Team、Enterprise Cloud 或 Enterprise Server 等付费方案。即使仓库是 Private，Pages 网页通常仍公开可访问；真正的页面访问控制需要企业级方案。不要在前端代码中放置密钥、Token、密码、私钥、备份或数据库。

## 文件结构

```text
legal-video-pwa/
├── index.html
├── manifest.webmanifest
├── sw.js
├── README.md
├── DEPLOY.md
├── .nojekyll
├── .gitignore
├── .gitattributes
├── robots.txt
├── proxy-example.mjs
├── test-source.json
├── source-tools/
│   ├── tvbox-configs.json
│   ├── wx-sources.json
│   ├── wx-sources-https-only.json
│   └── ofind/
│       ├── ofind-sources.json
│       ├── ofind-merged-https.json
│       ├── ofind-tvbox-standard-https.json
│       ├── ofind-site-check.csv
│       ├── ofind-child-check.csv
│       └── ofind-source-report.xlsx
└── icons/
    ├── icon.svg
    ├── icon-192.png
    ├── icon-512.png
    ├── icon-maskable-512.png
    └── apple-touch-icon.png
```
