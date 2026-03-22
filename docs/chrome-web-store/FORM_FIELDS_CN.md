# Chrome Web Store 表单逐字段模板（中文，可直接粘贴）

可直接按本文件填写 Google 扩展商店后台字段。

## 1）商店信息（Store Listing）

### 名称（Name）
ChatSaver

### 简短描述（Summary）
一键本地保存当前 AI 对话，支持搜索筛选，并导出 Markdown / JSON / PDF。

### 详细描述（Description）
ChatSaver 是一个本地优先（local-first）的浏览器扩展，帮助你保存当前可见的 AI 对话，并在本地完成管理与导出。

支持平台：
- ChatGPT
- Gemini
- Claude
- 豆包
- DeepSeek

核心功能：
- 一键手动保存当前对话
- 保存前预览，可编辑标题和标签
- 本地存储（IndexedDB）
- 关键词搜索 + 平台/标签/日期筛选
- 单条导出：Markdown / JSON / PDF
- 按筛选结果批量导出：Markdown / PDF
- JSON 导入（位于“高级工具”）并支持旧格式迁移

隐私与安全：
- 仅在你打开的受支持页面读取当前可见内容
- 不自动抓取历史对话
- 不直接调用平台官方 API
- 不收集账号密码、Cookie、会话令牌
- 数据默认仅保存在你的浏览器本地

重要声明：
ChatSaver 是独立开源项目，与 OpenAI、Google、Anthropic、字节跳动、DeepSeek 无官方隶属或背书关系。

### 分类（Category）
Productivity

### 语言（Language）
中文（可同时提交英文版本）

## 2）隐私实践（Privacy Practices）填写建议

以下答案仅在当前代码仍为“本地处理、无远程上传”时适用。

### 是否收集/传输数据
- 是否收集：`是（仅本地浏览器内）`
- 是否共享/传输给开发者或第三方：`否`
- 是否出售数据：`否`
- 是否用于与扩展无关目的：`否`
- 是否用于信贷/放贷：`否`

### 数据类型
- 网站内容（对话文本）：`本地收集/处理/存储，不传输`
- 个人通信：`否`
- 认证信息：`否`
- 金融支付信息：`否`
- 位置信息：`否`
- 浏览历史：`否（仅在用户触发时解析当前可见页面，且仅用于扩展功能）`
- 用户行为分析：`否`

### 可选补充说明（文本框）
本扩展仅在用户主动操作时，处理并保存受支持 AI 页面中的当前可见对话内容到本地 IndexedDB，用于保存、搜索、筛选、导出与导入。扩展不会将对话内容上传到开发者服务器。弹窗中的宣传滚动条仅在用户点击时打开官网链接（https://yjxai.cn）。

## 3）权限说明（Permissions Justification）

- `tabs`：用于获取当前活动标签页，并在用户触发后向该标签页发送提取消息。
- `host_permissions`：仅限受支持 AI 平台域名，用于在对应页面运行内容解析脚本。

## 4）审核备注（Reviewer Notes，可直接粘贴英文）

This extension (`ChatSaver`) is a local-first productivity tool.

Single purpose:
- Let users manually save currently visible AI chat conversations to local browser storage (IndexedDB), then search/filter/export them.

How it works:
- User opens a supported AI chat web page (ChatGPT, Gemini, Claude, Doubao, or DeepSeek).
- User clicks extension popup and manually starts save.
- Content script reads currently visible conversation DOM.
- Parsed data is stored in IndexedDB locally.
- User can search/filter and export in popup UI (Markdown / JSON / PDF print flow).
- JSON import exists under "Advanced Tools" for user-initiated local restore/migration.
- Popup includes a clickable promo ticker that opens `https://yjxai.cn` only when user clicks it.

Permissions justification:
- `tabs`: needed to identify active tab and send extraction message to that tab.
- `host_permissions` are limited to supported chat domains so content script can run only on those pages.

Data handling:
- No remote backend is used.
- No user conversation content is transmitted to external servers by the extension.
- Conversation content is stored locally in browser IndexedDB after explicit user action.
- No cookie/session/token collection.

Compliance:
- No auto-login, no history crawling, no bypassing platform restrictions.

Project affiliation:
- Independent project; not affiliated with OpenAI, Google, Anthropic, ByteDance, or DeepSeek.

## 5）必填链接（请替换成最终可访问地址）

- 隐私政策 URL：`https://<your-domain>/privacy-policy.html`
- 支持页面 URL：`https://<your-domain>/support.html`

## 6）提交前最后检查

- 仅用 `dist/` 打包 ZIP 上传。
- 截图与当前 UI 一致（含 PDF 导出和高级工具）。
- 隐私政策与支持页可在无痕窗口正常访问（HTTPS）。
- 移除所有占位符信息后再提交。
