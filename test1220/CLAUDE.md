# CLAUDE.md

本文件为 Claude Code（claude.ai/code）在本仓库中工作时提供指导。

## 项目是什么

一个「情侣点菜做饭」小程序：两个人各自点菜，应用自动合并成买菜清单，并记录谁做了饭。既可作为本地静态页面运行，也可作为局域网服务器运行，支持多设备实时同步。

## 交互规则

- 始终使用中文与用户交流，代码注释和变量命名可保留中文或英文，但回复、说明、总结一律用中文。
- 用户提出的需求如果含糊，先用自己的判断给出合理默认方案并直接执行，不要反复追问；只有遇到真正需要用户拍板的分歧时才提问。
- 修改代码时风格要和周围代码保持一致（注释密度、命名习惯、缩进方式）。
- 不要凭空添加本项目没有的东西（如构建工具、测试框架、依赖），除非用户明确要求。

## 常用命令

本项目没有构建步骤、没有包管理器、没有测试、没有 lint。零依赖，仅用 Node 核心模块。

- 启动服务器：`node server.js`（监听 `0.0.0.0:8080`，可用 `PORT` 环境变量覆盖端口）。启动后会打印局域网 IP，供手机访问。
- `手机打开.bat` 是 Windows 封装脚本，内部就是运行 `node server.js`（先检查是否安装了 Node）。
- 纯本地模式无需任何命令：直接用浏览器打开 `index.html` 即可。

## 架构

三个源文件，全是纯原生写法（无框架、无打包器）：

- **`state.js`** —— 唯一数据源。是一个 UMD 模块，对浏览器（`self.StateLib`）和 Node（`module.exports`）暴露相同的接口。它定义了默认状态结构、`normalize()`（把持久化/外部数据规整成合法状态），以及最重要的 `applyOp(state, op)` —— **唯一修改状态的入口**。每个功能都是 `applyOp` 的 `switch` 里的一种 `op` 类型（例如 `selectionSet`、`dishAdd`、`shopToggle`、`recordAdd`、`resetAll`）。
- **`index.html`** —— 整个前端。内联 CSS + 一段内联 `<script>`，使用 `StateLib`。它在内存中持有 `state`，并调用 `mutate(op)`：先乐观应用该操作并重渲染，然后要么 POST 到 `/api/op`（同步模式），要么写入 `localStorage`（本地模式）。
- **`server.js`** —— 零依赖 HTTP 服务器。负责提供静态文件，外加三个接口：
  - `GET /api/state` —— 返回完整状态快照
  - `POST /api/op` —— 应用一个操作、写入 `couple_meal_data.json`（约 400ms 防抖）、广播
  - `GET /api/events` —— SSE 流，任何改动都会把完整状态推给所有已连接客户端

同步模式与本地模式由 `index.html` 根据 `location.protocol`（`http:`/`https:` 即同步）判断。收到 SSE 消息时，客户端会用规整后的快照整体替换自己的状态并重渲染 —— 客户端不做单个操作的协调合并。

## 数据存储

- **同步模式**：状态持久化到 `couple_meal_data.json`（格式化 JSON，字段：`names`、`dishes`、`selections`、`shopping`、`records`）。按天的数据（`selections`、`shopping`）以 `new Date().toDateString()` 作为 key。
- **本地模式**：`localStorage`，key 为 `couple_meal_app_v1`。

## 如何添加功能

套路永远是：在 `state.js` 的 `applyOp` 里加一个 `op.type` 分支，然后在 `index.html` 的 UI 事件处理里调用 `mutate({ type: ..., ... })`。`renderAll()` 会重渲染整个页面，所以不需要做局部 DOM 更新。

## 备注

- `todo_manager.py` 和 `test` 文件是无关的遗留文件，不属于本应用（`test` 里内容只是「杀杀杀」）。
- 一道菜的身份标识是它的 `name`（字符串）；`applyOp` 按名字查找菜，而不是按 id。只有 `records` 使用生成的 id。
