# v1.3.3 回归测试

在仓库根目录使用 Node.js（建议 20 或更高版本）：

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/regression.cjs
```

可以通过 CHROMIUM_PATH 环境变量指定本地 Chromium。脚本会在临时本地 HTTP 服务中加载游戏、创建独立浏览器上下文、构造边界状态并测试按键、触控、存档及结算。测试完成后在根目录输出 test-results.json；任何断言失败或游戏运行异常都将返回非零退出码。测试结果文件和 node_modules 不需要提交。

覆盖 43 个场景，包括 2,187 种剧情组合、全部 11 个结局、10,000 米终点、旧航程迁移、桌面触控按钮隔离、停靠和购买提示。浏览器模拟未包含真机上的完整人工航程。

## 可选：固定随机种子的物理航程对比

```sh
node tests/pilot.cjs
node tests/pilot.cjs --baseline=3975530d7a098c983b619b24e109d5fd48c77215
node tests/pilot.cjs --careful
```

此脚本以 1/30 秒步长模拟真实游戏更新逻辑，用两个固定随机种子和简单的避障、攻击、拾取、停靠策略走完整航程；只在内存测试副本中暴露更新入口，不修改游戏文件。普通策略每 0.3 秒决策；谨慎策略每 0.2 秒决策且选安全航道。它关闭真实渲染、音频和持久化，只用于比较机制，不能视为真实玩家通关率或实际设备性能基准。输出 pilot-results.json。

## 音频测试
`node tests/audio.cjs`：在 Chromium 的 OfflineAudioContext 中渲染 21 种事件音效，检查有效信号、峰值、差异及水声；另验证声部上限、桌面/触屏激活、静音持久化、后台暂停与恢复、无 Web Audio 时仍正常运行。检测使用当前版本的音频引擎调试接口，并等待压缩发布包加载完毕。
