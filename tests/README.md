# v1.2.2 回归测试

在仓库根目录使用 Node.js（建议 20 或更高版本）：

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/regression.cjs
```

可以通过 CHROMIUM_PATH 环境变量指定本地 Chromium。脚本会在临时本地 HTTP 服务中加载游戏、创建独立浏览器上下文、构造边界状态并测试按键、触控、存档及结算。测试完成后在根目录输出 test-results.json；任何断言失败或游戏运行异常都将返回非零退出码。测试结果文件和 node_modules 不需要提交。

覆盖 22 个场景，包括 2,187 种剧情组合与全部 11 个结局，并非真实设备上的完整人工航程测试。
