'use client'

import { Bold, Italic, List, Link, Type } from 'lucide-react'

interface MarkdownToolbarProps {
  onInsert: (text: string, cursorOffset?: number) => void
}

export function MarkdownToolbar({ onInsert }: MarkdownToolbarProps) {
  const insertBold = () => {
    onInsert('**texte en gras**', -13) // Cursor before closing **
  }

  const insertItalic = () => {
    onInsert('*texte en italique*', -15) // Cursor before closing *
  }

  const insertList = () => {
    onInsert('\n- Premier élément\n- Deuxième élément\n- Troisième élément', 0)
  }

  const insertLink = () => {
    onInsert('[texte du lien](https://example.com)', -19) // Cursor before closing )
  }

  const insertHeading = () => {
    onInsert('\n## Titre de section\n', 0)
  }

  const buttonClass = "p-2 rounded-md hover:bg-divider/50 transition-colors text-muted hover:text-white"

  return (
    <div className="flex items-center gap-1 p-2 border-b border-divider bg-surface/30 rounded-t-lg">
      <button
        onClick={insertBold}
        className={buttonClass}
        title="Gras"
      >
        <Bold className="h-4 w-4" />
      </button>
      <button
        onClick={insertItalic}
        className={buttonClass}
        title="Italique"
      >
        <Italic className="h-4 w-4" />
      </button>
      <button
        onClick={insertHeading}
        className={buttonClass}
        title="Titre"
      >
        <Type className="h-4 w-4" />
      </button>
      <button
        onClick={insertList}
        className={buttonClass}
        title="Liste"
      >
        <List className="h-4 w-4" />
      </button>
      <button
        onClick={insertLink}
        className={buttonClass}
        title="Lien"
      >
        <Link className="h-4 w-4" />
      </button>
    </div>
  )
}






