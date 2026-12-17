import { useRef, useState, type ReactNode } from 'react'
import { cx } from './ui'

/** Simple drag-to-reorder container that works for lists & grids (pointer events, mouse + touch). */
export function useReorder<T>(items: T[], setItems: (v: T[]) => void) {
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return
    const next = items.slice()
    const [it] = next.splice(from, 1)
    next.splice(to, 0, it)
    setItems(next)
  }
  const handlers = (index: number) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      setDragIndex(index)
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', String(index))
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault()
      if (overIndex !== index) setOverIndex(index)
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault()
      if (dragIndex !== null) move(dragIndex, index)
      setDragIndex(null)
      setOverIndex(null)
    },
    onDragEnd: () => {
      setDragIndex(null)
      setOverIndex(null)
    },
  })
  return { handlers, move, dragIndex, overIndex }
}

export function DragItem({
  children,
  index,
  reorder,
  className,
}: {
  children: ReactNode
  index: number
  reorder: ReturnType<typeof useReorder<unknown>>
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      {...reorder.handlers(index)}
      className={cx(
        'transition',
        reorder.dragIndex === index && 'scale-95 opacity-40',
        reorder.overIndex === index && reorder.dragIndex !== index && 'ring-2 ring-brand-500 ring-offset-2 ring-offset-paper dark:ring-offset-stone-950',
        className,
      )}
    >
      {children}
    </div>
  )
}
