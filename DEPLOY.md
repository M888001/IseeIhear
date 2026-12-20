# GitHub Pages 真机部署步骤

这份文件用于把当前项目部署到 GitHub Pages，并在安卓、iPhone 上安装测试。

## 1. 上传前检查

项目根目录至少要包含：

```text
index.html
manifest.webmanifest
sw.js
icons/
  icon.svg
  icon-192.png
  icon-512.png
  icon-maskable-512.png
  apple-touch-icon.png
.nojekyll
robots.txt
.gitignore
.gitattributes
```

可选文件：

- `README.md`：说明文档。
- `DEPLOY.md`：本部署步骤。
- `test-source.json`：公开测试源，仅包含公开测试视频，可保留，也可删除。
- `source-tools/tvbox-configs.json`：TVBox 配置索引导入示例。
- `proxy-example.mjs`：服务端代理示例，GitHub Pages 不能运行它。

不要上传：

- `.env`
- API Key、Token、密码、私钥、证书
- 用户备份、数据库、本地视频、Cookie 或登录数据
- `node_modules/`、`backups/`、`data/` 等运行目录

如果已经误上传密钥，应立即在对应平台作废并重新生成，不能只删除文件。

## 2. 先确认 GitHub 套餐和仓库可见性

这一步不能只把仓库设为 `Private`：

- **GitHub Free 个人账号**：GitHub Pages 只能从 **Public 仓库**发布。如果仓库是 Private，Pages 通常无法启用。
- **GitHub Pro、GitHub Team、GitHub Enterprise Cloud、GitHub Enterprise Server**：可以从 Private 仓库发布 Pages。
- **即使从 Private 仓库发布，GitHub Pages 页面通常仍是公开网页**。知道完整地址的人可以访问；仓库源码私有不等于网页需要登录。
- **真正的“仅授权人员可访问页面”**：需要 GitHub Enterprise Cloud 等企业方案的 Pages 访问控制，普通个人 Pro 方案不提供该能力。

官方说明：GitHub Pages 可用于 GitHub Free 的公共仓库；私有仓库需要 GitHub Pro、Team、Enterprise Cloud 或 Enterprise Server。GitHub Pages 站点即使来自私有仓库，也可能公开可访问。

因此，按“尽量私密”的要求，有三条路：

1. **已有 GitHub Pro/Team 等付费方案**：建立 Private 仓库并发布 Pages；但不要把密钥、Token、密码、备份、数据库、Cookie 或个人数据放进项目。
2. **使用 GitHub Free，并接受源码公开**：只能把仓库设为 Public 才能免费使用 Pages。本项目已排除密钥和本地数据，并且 `robots.txt` 已禁止搜索引擎收录；但代码仍可能被其他人查看、下载或克隆。
3. **既想源码私有，又想页面只对自己开放**：不要把 GitHub Pages 当作访问控制方案。可保留 Private 仓库，把构建后的静态文件部署到自己的 HTTPS 服务器、NAS、Cloudflare Pages 或其他支持访问控制的平台。

## 3. 创建仓库

1. 登录 GitHub，点击右上角 `+` → `New repository`。
2. Repository name 建议填写不容易猜中的名称，例如 `legal-video-pwa`。
3. 如果使用付费方案且希望源码私有，选择 **Private**；如果使用 Free 且必须启用 Pages，选择 **Public**。
4. 不要勾选 `Add a README file`，避免本地和远程 README 冲突。
5. 点击 `Create repository`。

注意：私有仓库的源码默认只有你和被授权的协作者能查看、下载。但 GitHub Pages 发布后的网页仍可能被知道地址的人访问，因此不要在前端代码里放密钥。

## 4. 上传项目

### 方式 A：网页上传

1. 在新建仓库页面点击 `uploading an existing file`。
2. 把解压后的项目文件和 `icons` 文件夹拖入上传区。
3. 确认 `index.html` 在仓库最外层，而不是在某个子文件夹里。
4. 确认 `.nojekyll`、`.gitignore`、`.gitattributes`、`robots.txt` 等点开头文件也已上传。
5. 填写提交信息，例如 `首次部署影视学习库 PWA`。
6. 点击 `Commit changes`。

### 方式 B：Git 命令行

如果电脑已安装 Git，在解压后的项目目录执行：

```bash
cd legal-video-pwa
git init
git add .
git commit -m "首次部署影视学习库 PWA"
git branch -M main
git remote add origin https://github.com/你的用户名/legal-video-pwa.git
git push -u origin main
```

## 5. 开启 GitHub Pages

1. 进入仓库的 `Settings`。
2. 左侧选择 `Pages`。
3. `Source` 选择 `Deploy from a branch`。
4. `Branch` 选择 `main`，目录选择 `/root`。
5. 点击 `Save`。

等待 1～10 分钟后，页面会显示：

```text
https://你的用户名.github.io/legal-video-pwa/
```

建议用浏览器无痕窗口打开一次，确认页面能正常加载。若仓库是 Private 但当前套餐不支持 Pages，页面会提示无法启用；这时需要升级方案，或改用 Public 仓库/其他静态托管。

## 6. 安卓真机测试

1. 用 Android Chrome 或 Edge 打开 GitHub Pages 地址。
2. 等待页面加载完成。
3. 点击浏览器菜单。
4. 选择 `添加到主屏幕` 或 `安装应用`。
5. 从桌面图标进入，不要只在浏览器标签页中使用。
6. 测试：
   - 底部五个导航是否可点击；
   - 搜索、分类、详情、播放、收藏、历史是否正常；
   - 添加数据源、测试连接、复制诊断信息；
   - 断网后是否能打开已缓存的应用外壳和本地数据。

如果安装后仍显示旧版本：

1. 关闭手机上的 PWA。
2. 在 Chrome 中打开站点设置。
3. 清除站点数据或卸载 PWA 后重新安装。
4. 也可以在仓库提交新代码后等待几分钟，再下拉刷新。

## 7. iPhone 真机测试

1. 必须使用 **Safari** 打开 GitHub Pages 地址。
2. 点击底部的分享按钮。
3. 选择 `添加到主屏幕`。
4. 点击右上角 `添加`。
5. 从桌面图标进入。

iPhone 不能用 Chrome 完成完整的“添加到主屏幕”流程。

## 8. 数据源测试

GitHub Pages 只能托管静态文件，不能运行 Node.js 代理。

远程源需要满足：

- 地址是 `https://`；
- 手机浏览器可以直接打开；
- 返回 JSON，而不是登录页、HTML 错误页或验证码页；
- 源服务器允许跨域，或由你自己的服务端代理转发；
- 字段映射与实际 JSON 结构一致。

常见苹果 CMS 风格的 `vod_*` 字段会自动识别，包括 `vod_name`、`vod_pic`、`vod_year`、`vod_content`、`vod_actor`、`vod_director`、`vod_id`、`vod_play_from`、`vod_play_url` 等。如果你的接口字段特殊，再在数据源表单中手动填写映射。

如果显示 `Failed to fetch`，在应用内打开数据源诊断，复制以下信息：

- 源地址和协议；
- 当前页面协议；
- HTTP 状态码或错误类型；
- 网络状态；
- 最近错误信息。

如果源是 HTTP 地址，而 GitHub Pages 是 HTTPS，浏览器会拦截混合内容。需要把源改成 HTTPS，或部署自有代理。

### TVBox 配置与自动预检

1. 进入“我的 → 导入备份或 JSON”，选择 `source-tools/tvbox-configs.json`，也可直接导入 `source-tools/ofind/ofind-sources.json` 或 `ofind-tvbox-standard-https.json`。
2. 也可以在“仓库管理 → 添加”中把类型选择为 `TVBox 配置文件（站点索引）`。
3. 如果配置是 `{ "urls": [...] }` 索引，或外层包裹了 `data.sites` / `data.urls` 等结构，系统会按 TVBox 的 `name`、`api`、`key`、`type`、`url` 等特征自动解包并继续读取二级子配置；部分子配置失败时会显示“部分可用”，可展开“子配置状态”查看原始地址、实际访问地址、HTTP→HTTPS 尝试和失败原因。
4. HTTPS 页面请求 HTTP 子配置被拦截时，系统会自动尝试同域名的 HTTPS 地址；若目标服务没有 HTTPS、证书异常或未开放 CORS，仍需自有代理转发。
5. 导入后进入“我的 → TVBox 站点管理”，可启动批量健康预检。系统会分别探测列表、详情、线路和分集，并将结果标记为 `playable`、`list_ok`、`list_only`、`empty`、`error`、`unsupported` 或 `unknown`。
6. 可使用健康筛选、排序、错误原因查看和“导出诊断 JSON”。不要把“配置解析成功”“站点已连接”“列表能返回”直接等同于“可以播放”；只有详情和可解析线路/分集也通过，才会标记为 `playable`。
7. 在“我的 → 数据与存储”中可开启搜索聚合、首页聚合和分类页自动聚合。聚合搜索会并发查询已启用的健康源；首页聚合只取少量健康源首页内容，不抓取全库；分类页会把源原始分类映射到电影、电视剧、综艺、动漫、纪录片、短剧，并支持分页、标题年份去重、失败重试和空结果缓存。
8. JSON `type=1` 和 XML `type=0` 标准站点可尝试分类、筛选、分页、搜索、详情和线路解析；`csp_*`、Jar、本地服务、加密签名、登录鉴权或需要特殊请求头的站点，不能仅凭静态网页直接运行。相对 API 地址会按当前页面地址解析，`data:image/...` 和 `blob:` 封面可正常显示。
9. 若浏览器请求被 CORS 阻断，只能使用你拥有或已获授权的自有代理；代理应配置域名白名单、鉴权、速率限制和日志脱敏。

## 9. 测试完成后关闭

### 只关闭 Pages

进入：

```text
Settings → Pages → 关闭 GitHub Pages
```

关闭后网站不能继续通过 GitHub Pages 访问。已安装 PWA 可能仍能使用缓存外壳、本地收藏、历史和已保存数据源；如果远程源独立运行，源请求通常不受 GitHub Pages 关闭影响。

如果数据源 JSON、图片或代理也部署在 GitHub Pages 上，关闭 Pages 后这些资源也会失效。

### 删除整个仓库

进入：

```text
Settings → Danger Zone → Delete this repository
```

删除后 GitHub Pages 地址也会失效。

## 10. 交付前检查清单

- [ ] 已确认 GitHub 套餐是否允许 Private 仓库发布 Pages。
- [ ] 仓库可见性符合当前套餐和隐私要求。
- [ ] `index.html` 位于仓库根目录。
- [ ] `sw.js`、`manifest.webmanifest`、`icons/`、`.nojekyll` 均已上传。
- [ ] 没有 `.env`、密钥、证书、备份、数据库、Cookie 或用户数据。
- [ ] 无痕窗口能打开 HTTPS 地址。
- [ ] 安卓和 iPhone 都能从主屏幕启动。
- [ ] 底部导航、搜索、详情、播放、收藏、历史、备份恢复正常。
- [ ] 数据源诊断、本地 JSON 导入和苹果 CMS 多线路解析正常。
- [ ] TVBox 二级索引、批量健康预检、筛选排序、诊断导出、聚合搜索、首页聚合和顶部大类聚合正常。
- [ ] 安卓 Chrome 与 iPhone Safari 均能打开分类页、发起请求、加载卡片、翻页和手动重试。
- [ ] 已确认健康状态与实际播放结果一致；未把配置解析成功误判为可播放。
- [ ] 测试完成后已关闭 Pages 或删除仓库。
