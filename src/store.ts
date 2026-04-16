import { create } from 'zustand'
import { generateOptimizedSystemPromptMarkdown } from './lib/gemini'

const API_KEY_STORAGE_KEY = 'prompt-architect:geminiApiKey'

export type HistoryItem = Readonly<{
  id: string
  title: string
  draft: string
  optimizedPrompt: string
  createdAt: number
}>

type OptimizeStatus = 'idle' | 'loading' | 'error' | 'success'

type StoreState = Readonly<{
  apiKey: string | null
  draft: string
  history: readonly HistoryItem[]
  optimizedPrompt: string
  status: OptimizeStatus
  errorMessage: string | null
  selectedHistoryId: string | null
}>

type StoreActions = Readonly<{
  setApiKey: (apiKey: string) => void
  clearApiKey: () => void
  setDraft: (draft: string) => void
  selectHistory: (id: string) => void
  deleteHistory: (id: string) => void
  clearHistory: () => void
  optimize: () => Promise<void>
  copyOptimizedPrompt: () => Promise<boolean>
}>

export type AppStore = StoreState & StoreActions

function readStoredApiKey(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(API_KEY_STORAGE_KEY)
    return value && value.trim().length > 0 ? value : null
  } catch {
    return null
  }
}

function writeStoredApiKey(apiKey: string | null): void {
  if (typeof window === 'undefined') return
  try {
    if (!apiKey) {
      window.localStorage.removeItem(API_KEY_STORAGE_KEY)
      return
    }
    window.localStorage.setItem(API_KEY_STORAGE_KEY, apiKey)
  } catch {
    // ignore
  }
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function createTitleFromDraft(draft: string): string {
  const normalized = draft.trim().replace(/\s+/g, ' ')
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

function debugPost(payload: Readonly<Record<string, unknown>>): void {
  const body = JSON.stringify(payload)

  // Prefer same-origin request to avoid CORS / Private Network Access issues.
  // Vite dev server proxies this path to the local debug ingest endpoint.
  // #region agent log
  fetch('/__cursor_debug',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'d1a4bb'},body}).catch(()=>{});
  // #endregion

  // Fallback: try direct local ingest with minimal headers (may still be blocked by PNA/CORS)
  // #region agent log
  fetch('http://127.0.0.1:7691/ingest/cc0f5a87-2225-4339-80c0-aad4142de361',{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body}).catch(()=>{});
  // #endregion
}

async function optimizePrompt(params: Readonly<{ draft: string; apiKey?: string }>): Promise<string> {
  const { draft, apiKey } = params
  const trimmed = draft.trim()
  if (!trimmed) {
    return [
      '## 请输入内容',
      '',
      '在上方输入框里写下你当前的 Prompt 或需求，我会把它优化成更清晰、可执行、可复用的版本。',
    ].join('\n')
  }

  if (!apiKey) {
    return [
      '## 优化结果（示例）',
      '',
      '你尚未配置 Gemini API Key（环境变量 `VITE_GEMINI_API_KEY` 或右上角配置按钮），因此这里先返回一个本地示例结果。',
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
      '- 技术栈：React/TS/Tailwind/Zustand',
      '- UI：Slate-950 深色，rounded-2xl，微互动',
      '```',
    ].join('\n')
  }

  return generateOptimizedSystemPromptMarkdown(trimmed, { apiKey })
}

export const useAppStore = create<AppStore>((set, get) => ({
  apiKey: readStoredApiKey(),
  draft: '',
  history: [],
  optimizedPrompt: '',
  status: 'idle',
  errorMessage: null,
  selectedHistoryId: null,

  setApiKey: (apiKey) => {
    const next = apiKey.trim()
    if (!next) return
    writeStoredApiKey(next)
    set({ apiKey: next })
  },

  clearApiKey: () => {
    writeStoredApiKey(null)
    set({ apiKey: null })
  },

  setDraft: (draft) => set({ draft }),

  selectHistory: (id) => {
    const item = get().history.find((h) => h.id === id)
    if (!item) return
    set({
      selectedHistoryId: id,
      draft: item.draft,
      optimizedPrompt: item.optimizedPrompt,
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
    const currentDraft = get().draft
    const apiKey = get().apiKey ?? (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)
    set({ status: 'loading', errorMessage: null })

    debugPost({sessionId:'d1a4bb',runId:'pre-fix-2',hypothesisId:'H3',location:'src/store.ts:optimize',message:'Optimize started',data:{hasDraft:currentDraft.trim().length>0,hasApiKey:Boolean(apiKey)},timestamp:Date.now()})

    const optimizedPrompt = await optimizePrompt({ draft: currentDraft, apiKey })
    const isError = optimizedPrompt.startsWith('## 优化失败')

    const item: HistoryItem = {
      id: createId(),
      title: createTitleFromDraft(currentDraft),
      draft: currentDraft,
      optimizedPrompt,
      createdAt: Date.now(),
    }

    set((s) => ({
      optimizedPrompt,
      status: isError ? 'error' : 'success',
      errorMessage: isError ? '优化失败' : null,
      history: [item, ...s.history].slice(0, 50),
      selectedHistoryId: item.id,
    }))

    debugPost({sessionId:'d1a4bb',runId:'pre-fix-2',hypothesisId:'H3',location:'src/store.ts:optimize',message:'Optimize finished',data:{isError,optimizedLen:optimizedPrompt.length},timestamp:Date.now()})
  },

  copyOptimizedPrompt: async () => {
    const text = get().optimizedPrompt
    if (!text) return false
    return safeCopyText(text)
  },
}))

