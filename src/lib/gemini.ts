type GeminiGenerateOptions = Readonly<{
  apiKey: string
  model?: string
}>

export type GeminiSystemPromptSections = Readonly<{
  role: string
  task: string
  constraints: string
  examples: string
}>

export function buildSystemPromptInstruction(): string {
  const sections: GeminiSystemPromptSections = {
    role: '你要扮演的身份/视角（例如：资深前端架构师、产品经理、数据分析师）。',
    task: '要完成的目标与输出（明确输入、输出格式、边界）。',
    constraints: '硬性约束（技术栈/语言/风格/安全/性能/禁止事项/必须事项）。',
    examples: '给出 1-3 个示例（含输入与理想输出片段）。',
  }

  return [
    '你是一个提示词工程（Prompt Engineering）专家。',
    '请将用户的“草稿”改写为一个专业的【系统提示词 System Prompt】。',
    '',
    '输出要求：',
    '- 输出必须是结构化的 Markdown',
    '- 必须包含以下板块（使用二级标题）：Role, Task, Constraints, Examples',
    '- 每个板块内容要具体、可执行、可复用，避免空泛',
    '- 如果草稿信息不足，请在 Constraints 中显式列出你补全的默认假设',
    '- 不要输出任何与 Markdown 无关的解释性文字',
    '',
    '板块含义参考：',
    `- Role：${sections.role}`,
    `- Task：${sections.task}`,
    `- Constraints：${sections.constraints}`,
    `- Examples：${sections.examples}`,
  ].join('\n')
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

export async function generateOptimizedSystemPromptMarkdown(
  draft: string,
  options: GeminiGenerateOptions,
): Promise<string> {
  const trimmed = draft.trim()
  if (!trimmed) {
    return [
      '## Role',
      '你是一名提示词工程专家。',
      '',
      '## Task',
      '等待用户提供草稿，以便将其改写为结构化的系统提示词（Markdown）。',
      '',
      '## Constraints',
      '- 用户尚未提供草稿内容',
      '',
      '## Examples',
      '```text',
      '（请先输入草稿）',
      '```',
    ].join('\n')
  }

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai')
    const genAI = new GoogleGenerativeAI(options.apiKey)
    const preferredModel = options.model ?? 'gemini-3.1-pro-preview'
    const fallbackModels = ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-pro']
    const modelsToTry = [preferredModel, ...fallbackModels.filter((m) => m !== preferredModel)]

    debugPost({sessionId:'d1a4bb',runId:'pre-fix-2',hypothesisId:'H1',location:'src/lib/gemini.ts:generateOptimizedSystemPromptMarkdown',message:'Gemini request start',data:{preferredModel,modelsToTryCount:modelsToTry.length,hasDraft:trimmed.length>0},timestamp:Date.now()})

    const prompt = [
      buildSystemPromptInstruction(),
      '',
      '用户草稿：',
      '```text',
      trimmed,
      '```',
    ].join('\n')

    let lastErr: unknown = null
    for (const modelName of modelsToTry) {
      try {
        debugPost({sessionId:'d1a4bb',runId:'pre-fix-2',hypothesisId:'H1',location:'src/lib/gemini.ts:generateOptimizedSystemPromptMarkdown',message:'Gemini try model',data:{modelName},timestamp:Date.now()})

        const model = genAI.getGenerativeModel({ model: modelName })
        const result = await model.generateContent(prompt)
        const text = result.response.text()

        debugPost({sessionId:'d1a4bb',runId:'pre-fix-2',hypothesisId:'H1',location:'src/lib/gemini.ts:generateOptimizedSystemPromptMarkdown',message:'Gemini success',data:{modelName,textLen:text?.length??0},timestamp:Date.now()})

        return text.trim() || '（模型未返回文本）'
      } catch (err) {
        lastErr = err
        const message = err instanceof Error ? err.message : String(err)
        debugPost({sessionId:'d1a4bb',runId:'pre-fix-2',hypothesisId:'H2',location:'src/lib/gemini.ts:generateOptimizedSystemPromptMarkdown',message:'Gemini model failed',data:{modelName,errorMessage:message.slice(0,200)},timestamp:Date.now()})
      }
    }

    const message = lastErr instanceof Error ? lastErr.message : '未知错误'
    return [
      '## 优化失败',
      '',
      '模型调用发生异常，请稍后重试。',
      '',
      '```text',
      message,
      '```',
    ].join('\n')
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

