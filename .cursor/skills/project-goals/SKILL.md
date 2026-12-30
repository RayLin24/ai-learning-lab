---
name: project-goals
description: AI 交互学习实验室的核心指标、各子模块基线与目标、验证命令和不可突破的红线。评估改动及汇报完成前使用。
---

# 项目目标

**硬规则：宣称完成前，必须运行对应验证命令，并贴出改动前和改动后的真实输出。** 如实列出未覆盖范围；不得把待补脚本或静态检查说成浏览器实测。

目标：让中文学习者无需登录、无需 API Key，通过完整的浏览器本地课程和可操作实验理解 AI 概念。

基线日期：2026-12-30，开源准备阶段的本地源码。先运行 `npm run build`，再运行 `node scripts/check.mjs`。脚本需要 Node.js 22.18+ 或支持直接运行 TypeScript 的版本；Python 语法检查需要 `python3`。本项目用 Node.js 24 验证。

## 核心指标

| 指标 | 基线 | 目标 | 验证命令 |
| --- | --- | --- | --- |
| 完整可用课程：包含直觉讲解、已注册实验台、Python 代码与注释、至少 3 道小测 | 12/12（4 条路径）；原有 12 个课程 `slug` 均存在 | 100% 课程完整；保留原有课程及链接，新增课程同样完整 | `node scripts/check.mjs core` |

## 子模块指标

| 子模块 | 指标与基线 | 目标 | 验证命令 |
| --- | --- | --- | --- |
| 课程数据、Python 示例与小测（`src/data/`、`Quiz.tsx`） | 4 条路径、12 节课、36 道题；答案索引和解析有效，12 段 Python 语法检查通过 | 所有课程与题目保持有效，Python 语法错误为 0 | `node scripts/check.mjs course` |
| 交互实验台（`src/labs/`） | 12/12 课程与 `labRegistry` 一一对应，均使用 `LabChrome` 和 `PlayButtons`；每条路径 3 个实验 | 所有课程一对一注册，共享控件覆盖 100% | `node scripts/check.mjs labs` |
| 实验台浏览器交互 | 2026-12-30 使用仓库外的临时浏览器脚本验证 24/24 通过（12 个实验，分别在 1440px 桌面和 390px 窄屏下）；仓库内尚无自动化浏览器测试 | 全部实验可播放、单步和重置，调整参数后无报错、无异常数值 | **待补脚本**；补齐前运行 `npm run build && npm run preview`，在桌面和窄屏逐个打开 `/lesson/<slug>` 手动验证并记录 |
| 学习进度（`src/lib/progress.ts`、`src/hooks/useProgress.ts`） | 5/5 通过：保存、原存储键、取消标记、同步事件、损坏数据恢复 | 5/5 持续通过，旧进度不丢失 | `node scripts/check.mjs progress` |
| 页面、路由与构建（`src/pages/`、`src/components/`、Vite） | `npm run lint` 退出码 0；`npm run build` 退出码 0；`dist/` 有 4 个文件，3 个入口资源均存在；运行时网络或环境变量依赖为 0 | lint 与构建退出码均为 0；纯静态产物不依赖后端 | `npm run lint && npm run build && node scripts/check.mjs static` |
| 开源发布安全（源码与 `dist/`） | 发布前扫描未发现密钥、服务器 IP 或内部敏感信息 | 敏感信息为 0 | `node scripts/check.mjs security` |

安全脚本只覆盖常见模式，不能替代发布前对新增内容和外部资源的人工检查。

## 红线

- 源码、文档和构建产物中不得出现密钥、Token、密码、私钥、服务器 IP、SSH 信息、内部路径或个人隐私。唯一允许的 IP 是本地开发使用的回环地址 `127.0.0.1`。
- 必须能通过 `npm ci && npm run build` 生成纯静态、无需环境变量或后端的产物；不得提交 `node_modules/`、`dist/` 或 `.env*`。
- 不得留下损坏或未注册的交互实验台，不得删除已有课程，不得静默丢失学习者已保存的进度。
- 不得把教学模拟描述为真实大模型推理，不得将学习数据上传到外部服务。
- 不得为了通过检查而关闭 lint 规则、弱化 TypeScript 检查或删除失败的检查。
