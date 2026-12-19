# 月下灯舟网站

这个目录是当前线上网站的代码，放在 `website/` 下面，仓库根目录里的游戏文件和说明保持原样。

线上地址：<https://yuexiadengzhou.serveousercontent.com>

## 文件

| 路径 | 作用 |
| --- | --- |
| `public/index.html` | 线上入口页。列出《月下灯舟》，反馈表提交到本服务器的 `/feedback`。 |
| `public/game.html` | 入口页打开的游戏。内容和仓库根目录的 `game.html`、`月下灯舟.html` 相同。 |
| `public/assets/yuexia-cover.png` | 入口页封面。 |
| `public/assets/monitor.js` | 浏览器脚本。`server.py` 在送出 HTML 时把它插到 `</body>` 前面，并把打开、点击和按键发到 `/op`。 |
| `server.py` | 网站服务器。只监听本机，默认端口 8088。 |
| `watch.sh` | 守护脚本。8088 没有在监听时启动 `server.py`，并保持 Serveo 固定域名隧道。 |
| `visitor_summary.py` | 从访问日志汇总页面访问次数和浏览器数量。日志本身不在这个仓库里。 |
| `serveo_id_ed25519.pub` | Serveo 隧道用的 SSH 公钥。 |

仓库根目录的 `index.html` 是另一份入口页，这次没有替换它。

## 在本机用 8088 端口打开

`server.py` 绑定 `127.0.0.1`。端口来自环境变量 `PORT`，没有设置时是 `8088`。

静态文件目录固定为 `/workspace/yuexia-site/public`。访问日志、防火墙日志、反馈记录和操作日志也写在 `/workspace/yuexia-site/`，不写进仓库。

在原来的机器上，让 `/workspace/yuexia-site/public` 指向本目录的 `public/`（或把文件放在那里），然后在本目录执行：

```bash
python3 server.py
```

浏览器打开 <http://127.0.0.1:8088/>。服务器只提供这些路径：`/`、`/index.html`、`/game.html`、`/assets/yuexia-cover.png`、`/assets/monitor.js`、`/favicon.ico`。`POST /feedback` 接收反馈，`POST /op` 接收操作记录。

`watch.sh` 会一直循环：8088 没有监听就后台启动 `server.py`；隧道不在就用 SSH 把 `yuexiadengzhou.serveousercontent.com` 转到 `127.0.0.1:8088`。

## 密钥和日志没有放进仓库

- SSH 私钥不在仓库里。`watch.sh` 读取 `/workspace/yuexia-site/ssh/id_ed25519`。这里只提交了公钥 `serveo_id_ed25519.pub`。
- 反馈通知的地址原来写在 `server.py` 的 `WEBHOOK` 里。这个仓库可能公开，所以已经改成 `WEBHOOK = ""`，原来的地址没有保留。通知密钥从环境变量 `ROUTINE_WEBHOOK_SECRET_DA6C9D847B54` 读取，值不在仓库里。环境变量为空时不会发送通知。需要通知时，只在运行环境里填上地址和密钥，不要把它们提交回来。
- 不包含 `access.log`（访问记录，含代理看到的 IP）、`feedback.jsonl`、`operations.log`、`firewall.log`、`feedback-notify.log`，也不包含 `server.log`、`watch.log`、`serveo-fixed.log`。这些文件只在程序运行时出现在 `/workspace/yuexia-site/`，不要提交。

`server.py` 仍会在服务器上根据转发头判断访客 IP，用来选择反馈邮件的回复语言。判断结果写进反馈记录。这些记录没有放进仓库。
