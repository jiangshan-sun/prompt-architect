# Prompt Architect

[English](./README.md) | [中文](./README_ZH.md)

<div align="center">

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](./LICENSE)

</div>

---

## 📝 项目介绍

**Prompt Architect** 是一个利用大语言模型（通过 Google Gemini API）将模糊的提示词想法转化为专业、结构化系统提示词的Web应用。

将这个：

> "帮我写一个python脚本，用来做数据清洗"

转化为这个：

```markdown
## Role
你是一名专业的数据清洗专家，精通 Python 数据处理...

## Task
编写一个 Python 脚本，用于对数据进行清洗和预处理...

## Constraints
- 使用 pandas 进行数据处理
- 处理缺失值、重复数据...
- 输出清洗后的数据为 CSV/Excel 格式...

## Examples
输入: dirty_data.csv → 输出: cleaned_data.csv
```

---

## ✨ 功能特性

- **一键优化**：输入你的想法，自动生成专业的系统提示词
- **结构化输出**：始终生成 Role + Task + Constraints + Examples 四大板块
- **多模型兜底**：自动尝试 Gemini 3.1 → 2.0 Flash → 1.5 Pro
- **实时预览**：实时渲染 Markdown 预览
- **本地优先隐私**：你的提示词仅在本地处理（仅API调用时上传）

---

## 🛠️ 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 8 |
| 样式方案 | Tailwind CSS 4 |
| 状态管理 | Zustand |
| LLM API | Google Gemini (generative-ai SDK) |
| Markdown渲染 | react-markdown |

---

## 📦 安装步骤

```bash
# 1. 克隆仓库
git clone https://github.com/jiangshan-sun/prompt-architect.git
cd prompt-architect

# 2. 安装依赖
npm install

# 3. 配置 API 密钥
cp .env.example .env
# 编辑 .env 文件，添加你的 Gemini API 密钥：
# VITE_GEMINI_API_KEY=你的API密钥

# 4. 启动开发服务器
npm run dev
```

---

## 🔑 获取 Gemini API 密钥

1. 访问 [Google AI Studio](https://aistudio.google.com/app/apikey)
2. 创建新的 API 密钥
3. 将密钥添加到 `.env` 文件中的 `VITE_GEMINI_API_KEY`

---

## 📖 使用方法

1. 在浏览器打开 `http://localhost:5173`
2. 在输入框中输入你的提示词想法
3. 点击"优化"按钮生成结构化提示词
4. 从右侧预览面板复制结果

---

## 📁 项目结构

```
prompt-architect/
├── src/
│   ├── lib/
│   │   └── gemini.ts       # Gemini API 集成和提示词构建
│   ├── store/
│   │   └── promptStore.ts # Zustand 状态管理
│   ├── App.tsx           # 主应用组件
│   ├── main.tsx         # 入口文件
│   └── index.css        # 全局样式
├── public/
│   └── favicon.svg
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json
```

---

## 🔧 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run lint` | 运行 ESLint 检查 |
| `npm run preview` | 预览生产构建 |

---

## 🤝 贡献指南

欢迎提交 Pull Request！请参见 [贡献指南](./CONTRIBUTING.md)。

---

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源。

---

## 🙏 致谢

- [Google Gemini API](https://gemini.google.com/) 提供的大模型能力
- [Vite](https://vite.dev/) 提供的出色开发体验
- [Tailwind CSS](https://tailwindcss.com/) 提供的美观样式