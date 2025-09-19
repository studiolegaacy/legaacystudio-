'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Edit3, Eye } from 'lucide-react'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}

export function MarkdownEditor({ value, onChange, placeholder = '', rows = 6 }: MarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit')

  return (
    <div className="border border-divider rounded-lg overflow-hidden bg-surface">
      {/* Tabs */}
      <div className="flex border-b border-divider">
        <button
          onClick={() => setActiveTab('edit')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'edit'
              ? 'text-white bg-card border-b-2 border-accent'
              : 'text-muted hover:text-white'
          }`}
        >
          <Edit3 className="h-4 w-4" />
          Éditer
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'preview'
              ? 'text-white bg-card border-b-2 border-accent'
              : 'text-muted hover:text-white'
          }`}
        >
          <Eye className="h-4 w-4" />
          Prévisualiser
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'edit' ? (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            className="w-full bg-transparent text-white placeholder-muted resize-none focus:outline-none"
            style={{ minHeight: `${rows * 1.5}rem` }}
          />
        ) : (
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              components={{
                h1: ({ children }) => <h1 className="text-xl font-bold text-white mb-2">{children}</h1>,
                h2: ({ children }) => <h2 className="text-lg font-bold text-white mb-2">{children}</h2>,
                h3: ({ children }) => <h3 className="text-base font-bold text-white mb-1">{children}</h3>,
                p: ({ children }) => <p className="text-white mb-2">{children}</p>,
                ul: ({ children }) => <ul className="list-disc list-inside text-white mb-2">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside text-white mb-2">{children}</ol>,
                li: ({ children }) => <li className="text-white">{children}</li>,
                strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                em: ({ children }) => <em className="italic text-white">{children}</em>,
                code: ({ children }) => (
                  <code className="bg-gray-800 text-green-400 px-1 py-0.5 rounded text-sm">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="bg-gray-800 text-green-400 p-3 rounded-lg overflow-x-auto mb-2">
                    {children}
                  </pre>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-accent pl-4 italic text-muted mb-2">
                    {children}
                  </blockquote>
                ),
                a: ({ children, href }) => (
                  <a href={href} className="text-accent hover:underline" target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                )
              }}
            >
              {value || '*Aucun contenu à prévisualiser*'}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}






