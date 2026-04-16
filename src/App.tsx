import { useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { useAppStore } from './store'

function formatTime(ts: number): string {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ts))
}

export default function App() {
  const apiKey = useAppStore((s) => s.apiKey)
  const draft = useAppStore((s) => s.draft)
  const optimizedPrompt = useAppStore((s) => s.optimizedPrompt)
  const status = useAppStore((s) => s.status)
  const history = useAppStore((s) => s.history)
  const selectedHistoryId = useAppStore((s) => s.selectedHistoryId)

  const setApiKey = useAppStore((s) => s.setApiKey)
  const clearApiKey = useAppStore((s) => s.clearApiKey)
  const setDraft = useAppStore((s) => s.setDraft)
  const selectHistory = useAppStore((s) => s.selectHistory)
  const deleteHistory = useAppStore((s) => s.deleteHistory)
  const clearHistory = useAppStore((s) => s.clearHistory)
  const optimize = useAppStore((s) => s.optimize)
  const copyOptimizedPrompt = useAppStore((s) => s.copyOptimizedPrompt)

  const [copied, setCopied] = useState(false)
  const [apiKeyOpen, setApiKeyOpen] = useState(false)
  const [apiKeyDraft, setApiKeyDraft] = useState('')
  const [apiKeyVisible, setApiKeyVisible] = useState(false)
  const [apiKeySaved, setApiKeySaved] = useState(false)

  const isLoading = status === 'loading'
  const canOptimize = draft.trim().length > 0 && !isLoading

  const emptyHint = useMemo(() => {
    return [
      '## Prompt Architect',
      '',
      '在左侧会保存你的优化历史。',
      '',
      '在上方输入框里粘贴你的原始 Prompt，然后点击 **优化**。',
    ].join('\n')
  }, [])

  async function onOptimize(): Promise<void> {
    await optimize()
  }

  async function onCopy(): Promise<void> {
    const ok = await copyOptimizedPrompt()
    if (!ok) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 900)
  }

  function openApiKeyModal(): void {
    setApiKeyDraft(apiKey ?? '')
    setApiKeyVisible(false)
    setApiKeySaved(false)
    setApiKeyOpen(true)
  }

  function closeApiKeyModal(): void {
    setApiKeyOpen(false)
  }

  function onSaveApiKey(): void {
    const next = apiKeyDraft.trim()
    if (!next) return
    setApiKey(next)
    setApiKeySaved(true)
    window.setTimeout(() => setApiKeySaved(false), 900)
  }

  function onClearApiKey(): void {
    clearApiKey()
    setApiKeyDraft('')
    setApiKeySaved(true)
    window.setTimeout(() => setApiKeySaved(false), 900)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-lg font-semibold tracking-tight">
              Prompt Architect
            </div>
            <div className="text-xs text-slate-400">
              25:75 分栏 · 历史记录 · 优化编辑 · Markdown 预览
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openApiKeyModal}
              className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900/70 to-slate-800/50 px-3 py-2 text-xs text-slate-200 shadow-sm transition-transform duration-150 hover:to-slate-800/70 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60"
            >
              API Key
              <span
                className={[
                  'ml-2 inline-flex h-1.5 w-1.5 rounded-full align-middle',
                  apiKey ? 'bg-emerald-400' : 'bg-slate-600',
                ].join(' ')}
                aria-label={apiKey ? '已配置' : '未配置'}
              />
            </button>
            <button
              type="button"
              onClick={clearHistory}
              className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900/70 to-slate-800/50 px-3 py-2 text-xs text-slate-200 shadow-sm transition-transform duration-150 hover:to-slate-800/70 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60"
            >
              清空历史
            </button>
          </div>
        </div>

        {apiKeyOpen ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="配置 Gemini API Key"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeApiKeyModal()
            }}
          >
            <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950 shadow-xl">
              <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100">
                    Gemini API Key
                  </div>
                  <div className="text-xs text-slate-400">
                    仅保存在当前浏览器的 localStorage
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeApiKeyModal}
                  className="rounded-2xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-xs text-slate-200 transition-transform duration-150 hover:bg-slate-900/70 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60"
                >
                  关闭
                </button>
              </div>

              <div className="p-4">
                <div className="mb-2 text-xs text-slate-400">API Key</div>
                <div className="flex items-center gap-2">
                  <input
                    value={apiKeyDraft}
                    onChange={(e) => setApiKeyDraft(e.target.value)}
                    type={apiKeyVisible ? 'text' : 'password'}
                    placeholder="粘贴你的 Gemini API Key…"
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950/40 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
                  />
                  <button
                    type="button"
                    onClick={() => setApiKeyVisible((v) => !v)}
                    className="shrink-0 rounded-2xl border border-slate-800 bg-slate-900/40 px-3 py-3 text-xs text-slate-200 transition-transform duration-150 hover:bg-slate-900/70 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60"
                  >
                    {apiKeyVisible ? '隐藏' : '显示'}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500">
                    已配置：{apiKey ? '是' : '否'}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onClearApiKey}
                      disabled={!apiKey}
                      className={[
                        'rounded-2xl border px-3 py-2 text-xs shadow-sm transition-transform duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60',
                        apiKey
                          ? 'border-slate-800 bg-gradient-to-r from-slate-900/70 to-slate-800/50 text-slate-200 hover:to-slate-800/70'
                          : 'cursor-not-allowed border-slate-900 bg-slate-950/40 text-slate-600',
                      ].join(' ')}
                    >
                      清除
                    </button>
                    <button
                      type="button"
                      onClick={onSaveApiKey}
                      disabled={apiKeyDraft.trim().length === 0}
                      className={[
                        'rounded-2xl px-4 py-2 text-xs font-medium shadow-sm transition-transform duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60',
                        apiKeyDraft.trim().length > 0
                          ? 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 text-white hover:from-violet-400 hover:via-fuchsia-400 hover:to-pink-400'
                          : 'cursor-not-allowed bg-slate-800 text-slate-400',
                      ].join(' ')}
                    >
                      保存
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative border-t border-slate-800 px-4 py-3">
                <div
                  aria-live="polite"
                  className={[
                    'pointer-events-none absolute right-4 top-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 shadow-sm backdrop-blur transition-all',
                    apiKeySaved
                      ? 'translate-y-0 opacity-100'
                      : '-translate-y-1 opacity-0',
                  ].join(' ')}
                >
                  已保存
                </div>
                <div className="text-[11px] text-slate-500">
                  提示：配置后点击“优化”将直接调用 Gemini。
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
                <div className="text-sm font-medium text-slate-200">
                  历史记录
                </div>
                <div className="text-xs text-slate-500">
                  {history.length}/50
                </div>
              </div>

              <div className="max-h-[72vh] overflow-auto p-2">
                {history.length === 0 ? (
                  <div className="rounded-2xl p-4 text-sm text-slate-400">
                    还没有记录。点击右侧“优化”后会自动保存。
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {history.map((h) => {
                      const selected = h.id === selectedHistoryId
                      return (
                        <li key={h.id}>
                          <div
                            className={[
                              'group rounded-2xl border px-3 py-3 transition',
                              selected
                                ? 'border-violet-400/40 bg-violet-500/10'
                                : 'border-slate-800 bg-slate-950/20 hover:bg-slate-900/40',
                            ].join(' ')}
                          >
                            <button
                              type="button"
                              onClick={() => selectHistory(h.id)}
                              className="flex w-full items-start justify-between gap-3 text-left"
                            >
                              <div className="min-w-0">
                                <div className="truncate text-sm font-medium text-slate-100">
                                  {h.title}
                                </div>
                                <div className="mt-1 text-[11px] text-slate-500">
                                  {formatTime(h.createdAt)}
                                </div>
                              </div>
                              <div className="shrink-0 text-xs text-slate-500 transition group-hover:text-slate-300">
                                →
                              </div>
                            </button>

                            <div className="mt-2 flex items-center justify-end">
                              <button
                                type="button"
                                onClick={() => deleteHistory(h.id)}
                                className="rounded-xl border border-slate-800 bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300 opacity-0 transition hover:bg-slate-900 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60"
                              >
                                删除
                              </button>
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </div>
          </aside>

          <main className="lg:col-span-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
                <div className="text-sm font-medium text-slate-200">
                  主编辑区
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onOptimize}
                    disabled={!canOptimize}
                    className={[
                      'rounded-2xl px-4 py-2 text-sm font-medium shadow-sm transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60',
                      canOptimize
                        ? 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 text-white hover:from-violet-400 hover:via-fuchsia-400 hover:to-pink-400 active:scale-95'
                        : 'cursor-not-allowed bg-slate-800 text-slate-400',
                    ].join(' ')}
                  >
                    {isLoading ? '优化中…' : '优化'}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 p-4 lg:grid-cols-2">
                <section className="flex flex-col gap-3">
                  <div className="text-xs text-slate-400">
                    输入（原始 Prompt / 需求）
                  </div>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="把你现在的 Prompt 粘贴到这里…"
                    className="min-h-[260px] w-full resize-y rounded-2xl border border-slate-800 bg-slate-950/40 px-4 py-3 text-sm leading-6 text-slate-100 shadow-inner outline-none transition placeholder:text-slate-600 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
                  />
                  <div className="text-[11px] text-slate-500">
                    提示：可通过设置环境变量 `VITE_GEMINI_API_KEY` 启用真实模型调用。
                  </div>
                </section>

                <section className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-slate-400">结果（Markdown）</div>
                    <button
                      type="button"
                      onClick={onCopy}
                      disabled={!optimizedPrompt}
                      className={[
                        'rounded-2xl border px-3 py-2 text-xs shadow-sm transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 active:scale-95',
                        optimizedPrompt
                          ? 'border-slate-800 bg-gradient-to-r from-slate-900/70 to-slate-800/50 text-slate-200 hover:to-slate-800/70'
                          : 'cursor-not-allowed border-slate-900 bg-slate-950/40 text-slate-600',
                      ].join(' ')}
                    >
                      {copied ? '已复制' : '复制 Markdown'}
                    </button>
                  </div>

                  <div className="relative min-h-[260px] w-full overflow-auto rounded-2xl border border-slate-800 bg-slate-950/30 px-4 py-3">
                    <div
                      aria-live="polite"
                      className={[
                        'pointer-events-none absolute right-3 top-3 rounded-2xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 shadow-sm backdrop-blur transition-all',
                        copied
                          ? 'translate-y-0 opacity-100'
                          : '-translate-y-1 opacity-0',
                      ].join(' ')}
                    >
                      已复制
                    </div>
                    <div className="text-sm leading-6 text-slate-200">
                      <ReactMarkdown
                        components={{
                          h2: ({ children }) => (
                            <h2 className="mt-2 text-base font-semibold text-slate-100">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="mt-2 text-sm font-semibold text-slate-100">
                              {children}
                            </h3>
                          ),
                          p: ({ children }) => (
                            <p className="mt-2 text-sm text-slate-200">
                              {children}
                            </p>
                          ),
                          ul: ({ children }) => (
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-200">
                              {children}
                            </ul>
                          ),
                          li: ({ children }) => (
                            <li className="text-sm text-slate-200">{children}</li>
                          ),
                          code: ({ children }) => (
                            <code className="rounded-lg border border-slate-800 bg-slate-900/60 px-1.5 py-0.5 text-[12px] text-slate-100">
                              {children}
                            </code>
                          ),
                          pre: ({ children }) => (
                            <pre className="mt-3 overflow-auto rounded-2xl border border-slate-800 bg-slate-950/60 p-3 text-[12px] text-slate-100">
                              {children}
                            </pre>
                          ),
                        }}
                      >
                        {optimizedPrompt || emptyHint}
                      </ReactMarkdown>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
