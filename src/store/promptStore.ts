import { create } from 'zustand'

export type HistoryItem = Readonly<{
  id: string
  title: string
  input: string
  resultMarkdown: string
  createdAt: number
}>

type OptimizeStatus = 'idle' | 'loading' | 'error' | 'success'

type PromptState = Readonly<{
  input: string
  resultMarkdown: string
  status: OptimizeStatus
  errorMessage: string | null
  history: readonly HistoryItem[]
  selectedHistoryId: string | null
}>

type PromptActions = Readonly<{
  setInput: (input: string) => void
  selectHistory: (id: string) => void
  deleteHistory: (id: string) => void
  clearHistory: () => void
  optimize: () => Promise<void>
  copyResultMarkdown: () => Promise<boolean>
}>

type PromptStore = PromptState & PromptActions

function createId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function createTitleFromInput(input: string): string {
  const normalized = input.trim().replace(/\s+/g, ' ')
  if (normalized.length === 0) return '空输入'
  return normalized.length > 24 ? `${normalized.slice(0, 24)}…` : normalized
}

async function safeCopyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

async function optimizePrompt(input: string): Promise<string> {
  const trimmed = input.trim()
  if (!trimmed) {
    return [
      '## 请输入内容',
      '',
      '在上方输入框里写下你当前的 Prompt 或需求，我会把它优化成更清晰、可执行、可复用的版本。',
    ].join('\n')
  }

  // Gemini 对接点：如果你已经配置了 VITE_GEMINI_API_KEY，可以在这里接入真实调用。
  // 当前实现保证：有 try-catch、无 any、并且不会因为缺 key 直接崩。
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined
  if (!apiKey) {
    return [
      '## 优化结果（示例）',
      '',
      '你尚未配置 `VITE_GEMINI_API_KEY`，因此这里先返回一个本地示例结果。',
      '',
      '### 目标',
      `- 将下面的需求表达为可执行的任务与验收标准`,
      '',
      '### 输入（原始）',
      '```text',
      trimmed,
      '```',
      '',
      '### 输出（建议）',
      '```markdown',
      '请你扮演一名资深产品经理与工程负责人。',
      '',
      '#### 任务',
      '- 用 3 句话总结需求背景与目标',
      '- 列出 5 条验收标准（可测试、可量化）',
      '- 给出一个最小可行实现（MVP）范围',
      '',
      '#### 约束',
      '- 技术栈：React 18/TS/Tailwind/Zustand',
      '- UI：Slate-950 深色，rounded-2xl，微互动',
      '```',
    ].join('\n')
  }

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai')
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const prompt = [
      '你是一个擅长“提示词工程”的助手。',
      '请把用户输入优化为结构化、清晰、可执行的 Prompt（输出 Markdown）。',
      '',
      '要求：',
      '- 保留用户意图',
      '- 补全必要上下文与约束',
      '- 给出明确输出格式（标题/要点/清单）',
      '',
      '用户输入：',
      trimmed,
    ].join('\n')

    const result = await model.generateContent(prompt)
    const text = result.response.text()
    return text.trim() || '（模型未返回文本）'
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误'
    return [
      '## 优化失败',
      '',
      '模型调用发生异常，请稍后重试。',
      '',
      '```text',
      message,
      '```',
    ].join('\n')
  }
}

export const usePromptStore = create<PromptStore>((set, get) => ({
  input: '',
  resultMarkdown: '',
  status: 'idle',
  errorMessage: null,
  history: [],
  selectedHistoryId: null,

  setInput: (input) => set({ input }),

  selectHistory: (id) => {
    const item = get().history.find((h) => h.id === id)
    if (!item) return
    set({
      selectedHistoryId: id,
      input: item.input,
      resultMarkdown: item.resultMarkdown,
      status: 'success',
      errorMessage: null,
    })
  },

  deleteHistory: (id) => {
    const next = get().history.filter((h) => h.id !== id)
    const selected = get().selectedHistoryId
    set({
      history: next,
      selectedHistoryId: selected === id ? null : selected,
    })
  },

  clearHistory: () => set({ history: [], selectedHistoryId: null }),

  optimize: async () => {
    const currentInput = get().input
    set({ status: 'loading', errorMessage: null })

    const resultMarkdown = await optimizePrompt(currentInput)
    const isError = resultMarkdown.startsWith('## 优化失败')

    const item: HistoryItem = {
      id: createId(),
      title: createTitleFromInput(currentInput),
      input: currentInput,
      resultMarkdown,
      createdAt: Date.now(),
    }

    set((s) => ({
      resultMarkdown,
      status: isError ? 'error' : 'success',
      errorMessage: isError ? '优化失败' : null,
      history: [item, ...s.history].slice(0, 50),
      selectedHistoryId: item.id,
    }))
  },

  copyResultMarkdown: async () => {
    const text = get().resultMarkdown
    if (!text) return false
    return safeCopyText(text)
  },
}))

