---
title: "装 Tailscale 后谷歌打不开：一次 DNS 被抢走的排查"
date: 2026-12-30
tags: ["tailscale", "clash", "dns", "macos", "troubleshooting"]
description: "同一台 Mac 上跑着 Clash 和 Tailscale，为什么只有谷歌解析被污染——用 dig 对比两个 resolver，定位到 Tailscale 的 DNS 接管。"
draft: true
photo_url: "dns-cover.png"
photo_title: "Tailscale 抢走了 DNS"
---

> **素材来源**：本机 2026-12-27 的一次排查（Clash Verge Rev TUN + Tailscale MagicDNS）。
> **可公开性**：可公开（已去掉 tailnet 名与内网 DNS / 域名）。
> **发布前**：删掉这个引用块，把 `draft` 改成 `false`，`git mv` 到 `src/content/posts/`。

某天开始，`https://www.google.com` 在浏览器里一直转圈，最后超时。别的站都正常，`github.com`、`example.com`、`cloudflare.com` 都秒开，只有谷歌打不开。

这种「别的站都好、就某个站不行」最容易让人以为节点挂了。但节点没坏，问题在 DNS。

## 这台 Mac 上叠了两层

机器上跑着 Clash（TUN 模式），全机流量走它出去，DNS 也被它接管：域名先拿到一个假 IP（fake-ip，`198.18.0.0/16` 段），真正的解析在代理那一侧做。后来装了 Tailscale，它默认开着「Use Tailscale DNS」（MagicDNS），把系统 DNS 指到 `100.100.100.100`。

平时两者相安无事，这次撞上了。

## 分别问两个 resolver

排查 DNS，最直接的办法是绕开系统配置，直接问指定的 resolver：

```
$ dig +short @100.100.100.100 www.google.com
174.132.167.252

$ dig +short @114.114.114.114 www.google.com
198.18.0.46
```

两个答案完全不同。问 `114.114.114.114`（走 Clash 的 TUN）拿到 `198.18.0.46`，这是 Clash 的 fake-ip，说明代理链路是好的；问 `100.100.100.100`（Tailscale 的 DNS）拿到 `174.132.167.252`，一个跟谷歌无关的地址，明显被污染了。

再看系统实际用的是谁：

```
$ scutil --dns | grep -A2 'resolver #1'
```

`100.100.100.100` 排在 order 100000，优先级最高。也就是说，系统默认把查询交给了 Tailscale 的 DNS。

## 为什么会这样

Tailscale 开了 MagicDNS 后会接管系统 DNS，指向 `100.100.100.100`。如果 tailnet 里没配上游 DNS，它会退回到「系统原本的默认 DNS」（比如 `114.114.114.114`）去查。

问题在于，这条查询走的是 Tailscale 自己的通道，而不是 Clash 的 TUN。Clash 的 fake-ip 完全没参与，查询是明文出去的，结果被污染。谷歌这种被重点「照顾」的域名就中招了，别的域名污染没那么严重，看起来正常。

两个都想管 DNS 的工具叠在一起，实际生效的那个（Tailscale）绕过了你以为在生效的那个（Clash）。

## 修法

最干净的做法是让 Tailscale 别碰系统 DNS：

```
$ tailscale set --accept-dns=false
```

执行后 resolver #1 回到 `114.114.114.114`，Clash 重新接管，谷歌恢复 200。

代价是这台 Mac 解析不了 tailnet 内部的 `*.ts.net` 域名了。手机不受影响（Tailscale Serve 照常）。如果两边都要，可以给 `*.ts.net` 单独加一个 `/etc/resolver/` 条目指回 `100.100.100.100`，需要 sudo。

## 小结

「别的站都正常、就某个站打不开」先怀疑 DNS，别急着换节点。用 `dig @<resolver>` 分别问不同的 resolver，谁返回假 IP 一眼就看出来。TUN 模式的代理，加上任何会改系统 DNS 的工具（Tailscale、VPN、别的 DNS 客户端），都可能打架；谁的 resolver order 高谁说了算，而它不一定是你以为的那个。想知道系统实际用哪个 resolver，`scutil --dns` 比看配置文件靠谱。
