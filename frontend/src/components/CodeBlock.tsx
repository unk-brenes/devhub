import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { codeToHtml } from 'shiki'

interface CodeBlockProps {
  code: string
  language: string | null
}

const LANGUAGE_ALIASES: Record<string, string> = {
  'c#': 'csharp',
  cs: 'csharp',
  csharp: 'csharp',
  ts: 'typescript',
  typescript: 'typescript',
  tsx: 'tsx',
  js: 'javascript',
  javascript: 'javascript',
  jsx: 'jsx',
  py: 'python',
  python: 'python',
  sh: 'bash',
  shell: 'bash',
  bash: 'bash',
  ps1: 'powershell',
  powershell: 'powershell',
  yml: 'yaml',
  yaml: 'yaml',
  md: 'markdown',
  markdown: 'markdown',
  sql: 'sql',
  json: 'json',
  html: 'html',
  css: 'css',
}

function resolveLanguage(raw: string | null): string {
  if (!raw) return 'plaintext'
  const normalized = raw.trim().toLowerCase()
  if (!normalized) return 'plaintext'
  return LANGUAGE_ALIASES[normalized] ?? normalized
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [highlighted, setHighlighted] = useState<{
    code: string
    lang: string
    html: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const resolvedLang = resolveLanguage(language)

  useEffect(() => {
    let cancelled = false

    async function highlight() {
      try {
        const html = await codeToHtml(code, {
          lang: resolvedLang,
          theme: 'github-dark-default',
        })
        if (!cancelled) {
          setHighlighted({ code, lang: resolvedLang, html })
        }
      } catch {
        try {
          const fallbackHtml = await codeToHtml(code, {
            lang: 'plaintext',
            theme: 'github-dark-default',
          })
          if (!cancelled) {
            setHighlighted({ code, lang: resolvedLang, html: fallbackHtml })
          }
        } catch {
          // Keep plaintext fallback rendered
        }
      }
    }

    void highlight()

    return () => {
      cancelled = true
    }
  }, [code, resolvedLang])

  const highlightedHtml =
    highlighted?.code === code && highlighted?.lang === resolvedLang ? highlighted.html : null

  const isProse = resolvedLang === 'markdown' || resolvedLang === 'plaintext'

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-lg border border-[#1f242d] bg-[#0e1117] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1f242d] bg-[#12151e]">
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
          {language?.trim() || 'texto'}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium border transition-colors ${
            copied
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-[#181c26] text-slate-300 border-[#262c3a] hover:bg-[#202533] hover:text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copiado
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copiar
            </>
          )}
        </button>
      </div>

      {highlightedHtml ? (
        <div
          className={`shiki-wrapper ${isProse ? 'shiki-wrap' : ''}`}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      ) : (
        <pre
          className={`m-0 p-4 px-5 text-[13px] leading-relaxed font-mono text-slate-200 ${
            isProse ? 'whitespace-pre-wrap break-words' : 'overflow-x-auto'
          }`}
        >
          <code>{code}</code>
        </pre>
      )}
    </div>
  )
}
