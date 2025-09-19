'use client'

import { useState, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import { Edit3, Eye } from 'lucide-react'
import { MarkdownToolbar } from './MarkdownToolbar'

interface PremiumMarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}

export function PremiumMarkdownEditor({ 
  value, 
  onChange, 
  placeholder = '', 
  rows = 8 
}: PremiumMarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleToolbarInsert = (text: string, cursorOffset: number = 0) => {
    if (!textareaRef.current) return

    const textarea = textareaRef.current
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    
    // Insert the text at cursor position
    const newText = value.slice(0, start) + text + value.slice(end)
    onChange(newText)

    // Set cursor position after insertion
    setTimeout(() => {
      const newCursorPos = start + text.length + cursorOffset
      textarea.focus()
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }

  return (
    <div className="border border-divider rounded-lg overflow-hidden bg-surface/50 shadow-sm">
      {/* Tabs as Segmented Controls */}
      <div className="flex border-b border-divider bg-surface/30">
        <button
          onClick={() => setActiveTab('edit')}
          className={`
            flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-200
            ${activeTab === 'edit'
              ? 'text-white bg-accent/10 border-b-2 border-accent'
              : 'text-muted hover:text-white hover:bg-white/5'
            }
          `}
        >
          <Edit3 className="h-4 w-4" />
          Éditer
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`
            flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-200
            ${activeTab === 'preview'
              ? 'text-white bg-accent/10 border-b-2 border-accent'
              : 'text-muted hover:text-white hover:bg-white/5'
            }
          `}
        >
          <Eye className="h-4 w-4" />
          Prévisualiser
        </button>
      </div>

      {/* Content Area */}
      {activeTab === 'edit' ? (
        <div>
          <MarkdownToolbar onInsert={handleToolbarInsert} />
          <div className="p-4">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              rows={rows}
              className="w-full bg-transparent text-white placeholder-muted/60 resize-none focus:outline-none text-sm leading-relaxed"
              style={{ minHeight: `${rows * 1.5}rem` }}
            />
          </div>
        </div>
      ) : (
        <div className="p-6">
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h1 className="text-2xl font-bold text-white mb-4 pb-2 border-b border-divider">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-xl font-bold text-white mb-3 mt-6">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-lg font-bold text-white mb-2 mt-4">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="text-white mb-4 leading-relaxed">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside text-white mb-4 space-y-1 ml-4">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside text-white mb-4 space-y-1 ml-4">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="text-white leading-relaxed">
                    {children}
                  </li>
                ),
                strong: ({ children }) => (
                  <strong className="font-bold text-white">
                    {children}
                  </strong>
                ),
                em: ({ children }) => (
                  <em className="italic text-white">
                    {children}
                  </em>
                ),
                code: ({ children }) => (
                  <code className="bg-gray-800/50 text-green-400 px-2 py-1 rounded text-sm font-mono border border-gray-700">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="bg-gray-900/50 text-green-400 p-4 rounded-lg overflow-x-auto mb-4 border border-gray-700">
                    {children}
                  </pre>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-accent pl-4 italic text-muted mb-4 bg-accent/5 py-2 rounded-r">
                    {children}
                  </blockquote>
                ),
                a: ({ children, href }) => (
                  <a 
                    href={href} 
                    className="text-accent hover:text-accent/80 underline decoration-accent/50 hover:decoration-accent transition-colors" 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    {children}
                  </a>
                ),
                hr: () => (
                  <hr className="border-divider my-6" />
                )
              }}
            >
              {value || '*Commencez à écrire votre annonce...*'}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}






