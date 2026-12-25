---
title: "把 Jekyll 站迁到 Astro，18 个旧 URL 一个都不能变"
date: 2026-12-23
tags: ["astro", "jekyll", "migration", "github-pages"]
description: "把 2014 年的 Jekyll + Grunt 博客整体迁到 Astro，18 个旧 URL 逐个断言不变。"
draft: false
comments: true
---

这个博客从 2014 年开到现在，一直是 Jekyll + Grunt。这次把它整个换成了 Astro。动手之前我给自己定了一条硬线：**18 个旧 URL 一个都不能变**。

## 为什么 URL 不能变

评论是绑在 `pathname` 上的。早先用 Disqus 时靠 `page.identifier`，现在的 giscus 用 `mapping: 'pathname'` —— URL 一改，评论就对不上了。还有外链和搜索引擎：八年里这些地址被贴到过各种地方，排名也是按这些地址攒起来的。sitemap 和 Atom feed 里存的也是这些地址，改一次 URL，等于把这些引用全部作废。

老站 `_config.yml` 里写的是：

```yaml
permalink: pretty
```

`pretty` 出来的地址就是 `/YYYY/MM/DD/slug/`，比如 `/2014/01/26/jekyll-github/`。这 18 个地址，就是这次的验收标准。

要保的不只是文章页。评论锚点也在这条线上：老站标签锚点用的是 Ruby `CGI.escape` 的形式（`#sublime+text`），所以 `/tags/#...` 这类老链接也得照样能跳。文章里的配图更直接 —— `{% postfile %}` 展开出来的资源地址是 `/YYYY/MM/DD/slug/<file>`，跟文章同在一个目录下，文章 URL 一变，图就全挂。

## 为什么换掉 Jekyll + Grunt

老站基本是 2019 年的时间胶囊。`package.json` 里是 `grunt ^0.4.5`、`grunt-contrib-compass ^0.7.0`，`engines` 还写着 `node >=0.8.0`；`Gemfile` 里是 `jekyll ~>1.4.0`、`redcarpet`、`compass >=0.12`；`_config.yml` 里还留着 `pygments: true`。Compass 要 Ruby ≤ 2，pygments.rb 要 Python 2，本机现在装的是 Ruby 4 —— 一条都装不上。

前端那套也是同一个年代的：bower 拉 `normalize-css`、`jquery`、`modernizr`、`font-awesome`，构建产物里还发布过 `/_bower_components/` 整个目录。有意思的是 jQuery 和 modernizr 其实从来没被页面引用过，纯粹是当年脚手架带进来的。

摆在面前三条路：

- **修旧链**：把 Ruby、Python、node 全降回 2019 年的版本。能跑，但等于给一台旧机器续命。
- **原地现代化**：把 Jekyll 升到 4，再逐个换掉 Compass、pygments、bower。改动面比重建还大。
- **另起炉灶**：新起一个 Astro 项目，只保证 URL 和内容不变，旧树原样留着当回滚。

我选了第三条。旧目录 `app/`、`Gruntfile.js`、`_config.yml`、`bower.json` 一个没动，`master` 上 2019 年的产物也还在，随时能退回去。新项目放在 `astro/` 子目录里，自带 `package.json` 和 `pnpm-lock.yaml`，跟旧树互不干扰。

## 迁移怎么做

18 篇文章原样搬到 `src/content/posts/`，每篇带资源的文章旁边放一个同名目录，对应旧的 `app/_postfiles/<post-id>/`。一共 9 个这样的资源目录。

frontmatter 做了一次映射。旧的：

```yaml
layout: post
comments: yes
tags: [jekyll, github]
title: "使用Jekyll与GitHub Pages构建网站"
description: "..."
```

新的：

```yaml
title: "使用Jekyll与GitHub Pages构建网站"
date: 2014-01-26
tags: ["jekyll","github"]
description: "..."
draft: false
comments: true
```

`date` 从文件名取，`layout` 由路由决定，`comments` 从 `yes` 变成 `true`。

最麻烦的是自定义的 `{% postfile %}` 标签。旧文里是这么写的：

```
![]({{ site.cdnurl }}{% postfile octojekyll.png %})
```

它会被展开成 `https://huntout.github.io/2014/01/26/jekyll-github/octojekyll.png`。新站没有 Liquid，就把这行直接写成最终地址：

```
![](/2014/01/26/jekyll-github/octojekyll.png)
```

markdown 渲染也做了对齐。老站用 redcarpet 但没开 `smart`，所以引号、破折号都是直的；Astro 默认开 `smartypants` 会转成弯引号，我在 `astro.config.mjs` 里关掉了。内联 HTML 也原样保留，比如两张图标图上的 `align="right"` —— 过时，但浏览器还认，主题里也有 `img[align=right]` 的样式，为此还把 Astro 的 JSX 类型放宽了一处。

顺带修掉了一个旧 bug。Sublime Text 那篇文章的代码块里有 `{{#foo}}` 这样的片段，当年 Liquid 会把它当成变量吞掉，Astro 构建出来反而是完整的。反过来也有要留意的地方：`2018-03-21-iterm2-oh-my-zsh` 里有两张外链图，GitHub 的 camo 代理已经 403，只能回到原始的 `s3.amazonaws.com` 源，把图片下载到本地。这样它也就成了第 9 个资源目录。

主题 SCSS 基本原样搬过来，只是 Compass 去掉了（这套主题本来就没用 Compass 的 mixin），代码高亮从 Pygments 换成 Shiki 的 `solarized-dark`，配色跟老站一致。SCSS 里还留着老的 `@import` 写法，只在 Dart Sass 2.0 会报错的地方做了现代化（`math.div`、`color.adjust`），`@import` 的弃用告警在 `astro.config.mjs` 里静音了。排序也照抄：文章按时间倒序，同一天的按文件名反序 —— 这是 Jekyll 的行为，所以 `rvm` 排在 `iterm2-oh-my-zsh` 前面。

## URL 怎么保证不变

核心是「文件名即 URL」。`src/content/posts/2014-01-26-jekyll-github.md` 对应 `/2014/01/26/jekyll-github/`，路由 `[year]/[month]/[day]/[slug].astro` 按文件名拆出年月日和 slug。

资源目录靠一个构建集成复制过去：

```js
const dest = path.join(outDir, year, month, day, slug);
await mkdir(dest, { recursive: true });
await cp(path.join(POSTS_DIR, entry.name), dest, { recursive: true });
```

这样 `/2014/01/26/jekyll-github/octojekyll.png` 这种老资源地址也照样能打开。

最后加了一条构建期断言 `check:urls`，把 18 个 URL 逐个查一遍：

```js
const url = `/${year}/${month}/${day}/${slug}/`;
urls.push(url);
try {
  await access(path.join(dist, year, month, day, slug, 'index.html'));
} catch {
  missing.push(url);
}
```

跑通就是 `OK: all 18 post URLs present in dist/`。这条检查也放进了 CI，URL 掉了构建就红。

非文章的地址也一并保住了：`/`、`/archive/`、`/tags/`、`/about/`、`/404.html`、`/atom.xml`、`/robots.txt`，还有 `/img/*`、`/fonts/*`、`/res/*` 这些静态目录。sitemap 也回到了老地址 —— `@astrojs/sitemap` 生成的是 `sitemap-index.xml` 加一个 `sitemap-0.xml`，我加了个 `sitemap-alias` 集成把唯一的分片再镜像成 `/sitemap.xml`，老地址继续能用。

## 顺手换掉的外部依赖

- **Google Analytics**：`UA-47439417-1` 早就没数据了，换成 GA4。ID 还是占位符 `G-XXXXXXXXXX`，组件只在 ID 像真的时才输出 `gtag.js`，所以占位符状态下不发任何请求。
- **腾讯统计**：`tajs.qq.com` 那个服务基本死了，直接删掉。
- **Feedburner**：`feeds.feedburner.com/huntout` 已经关停，换成自托管的 `/atom.xml`，URL 没变。
- **Google CSE**：换成 Pagefind，构建时生成静态索引，不再依赖第三方。`pnpm build` 里是 `astro build && pagefind --site dist`，索引和 UI 都写进 `dist/pagefind/`；所以搜索只在构建产物上能用，`pnpm dev` 里没有。页头页脚都标了 `data-pagefind-ignore`，结果只收正文。`/404.html` 的搜索框还会用缺失的路径预填，跟老的 CSE 行为一样。
- **Disqus**：换成 Giscus，`repoId` / `categoryId` 还是空的，没填就什么都不渲染。老评论不迁移。

顺带说一句，Font Awesome 当年是从 `/_bower_components/font-awesome/fonts/` 直接发布的，现在改从 npm 包来，字体文件带内容哈希落在 `/_astro/` 下。旧的 `.htaccess` 也从 `app/` 抄了过来，纯为对齐 —— GitHub Pages 是 Apache 之外的东西，会直接忽略它。

## 发布链路

部署走 GitHub Actions，推到 `yo` 分支就构建发布：

```yaml
on:
  push:
    branches: [yo]
  workflow_dispatch:
```

workflow 跑在 `ubuntu-latest` 上：`pnpm/action-setup`（7.33.7，跟 lockfile 版本对齐）→ `actions/setup-node`（Node 22，带 pnpm 缓存）→ `pnpm install --frozen-lockfile` → `pnpm build` → `pnpm check:urls` → 上传 `astro/dist` → `actions/deploy-pages`。权限是 `contents: read`、`pages: write`、`id-token: write`，用的是默认的 `GITHUB_TOKEN`，不需要任何 secret。

这里有个坑值得单独说。Pages 当时配的是 **legacy** 构建、源指向 `yo` 的根目录，而 `yo` 根下没有 `index.html`。这种情况下直接 push `yo`，Pages 会用它自己的 legacy 构建去跑那个分支，把线上换成一份坏页面。当时线上还是 2019 年 `master` 的产物（HTTP 200，`last-modified: 2019-01-15`）。所以顺序必须是：先把 Pages 的 Source 改成 **GitHub Actions**，再 push `yo`。回滚就是把 Source 改回 `master` 根目录。

整个迁移是一条能逐条回看的提交链，从脚手架到发布一共 13 个 commit：

```
ba74c20 chore(astro): scaffold the Astro project and pnpm toolchain
afd163b feat(astro): port the Jekyll theme, layouts and pages
d32d3bf feat(astro): migrate the 18 posts and their postfile assets
aaa13a3 docs: document the Astro toolchain and the migration report
d299c08 fix(astro): keep legacy markdown rendering and the IE8 notice
8e0053e feat(astro): enable GA4 and Giscus with owner placeholders
8f8bbcc feat(astro): replace Google CSE with Pagefind and add a sitemap
2812373 ci(pages): deploy the Astro build to GitHub Pages from yo
df1195d docs(astro): document GA4, Giscus, Pagefind, sitemap and the Pages switch
9797837 fix(astro): only emit the GA4 snippet when a real measurement ID is set
76e03eb docs: describe the live Pages deploy and drop company-specific notes
b9e3084 ci(pages): scope the Pages and OIDC permissions to the deploy job
f9a1b2d fix(pages): restore the official workflow permissions and correct the live-site docs
```

## 收尾

这次迁移我大概会这么复用：

1. 先把旧 URL 列成清单，当成验收标准。
2. 新项目独立建，旧树原样留着当回滚。
3. 文件名定 URL，资源目录跟着文章走。
4. 把 URL 清单写成构建期断言，进 CI。
5. 外部依赖逐个过一遍，能自托管的就自托管。
6. 发布前先确认托管平台的构建方式，别让一次 push 把线上换掉。

18 个 URL，一个没变。

> 补记：这篇文章发布当天，源分支就从 `yo` 改名成了 `main` —— 上面的 `branches: [yo]` 是当时的真实配置，现在触发条件是 `main`。顺带一个坑：`github-pages` 环境有自己的部署分支白名单，改名时要一起改，否则 deploy job 会在第一步之前就失败。

> 再补一句：上线确认没问题之后，旧树（`app/`、`Gruntfile.js`、`_config.yml`、`bower.json`）也清掉了 —— 上面「一个没动」说的是迁移当天。回滚改从 tag `legacy-2019` 取，旧源码本身还在删除那次提交之前的 git 历史里。另外那个 URL 断言原本是读 `app/_posts` 列清单的，树一删就 ENOENT，所以最后把 18 条旧 URL 直接冻进脚本里了 —— 断言反而更硬：文件名一改就报错。

> 再补：GA4 和 Giscus 后来也都填上了 —— GA4 用 `G-PCXXQ0239E`，Giscus 的 `repoId` / `categoryId` 对应 `Announcements` 分类（只有维护者能在那个分类发起讨论，所以讨论由 giscus app 创建）。上面那两行写的是迁移当天的状态。另外 URL 断言的输出现在不写死数字了：`OK: all N post URLs present in dist/`，N 是「18 条冻结的旧 URL 加上 `src/content/posts/` 里的每一篇」。
