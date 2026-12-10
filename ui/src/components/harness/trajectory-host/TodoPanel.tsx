"use client";
// The harness's own task-list panel, copied as-is from the alpha.4 tree:
//   packages/client/ui-conversation/src/client/skeleton/TodoPanel.tsx
//     (TodoPanel + progressLabel + statusDotState + statusLabel)
// It renders a Session's current task list — the whole-list snapshot the
// agent writes for itself with the `todo/write` tool (TodoItem in
// ../trajectory/contract/todo.d.ts, verbatim from
// packages/todo/tool-todo/src/types.ts).
//
// Host adaptations (the same seams the rest of this clone uses):
// - TodoItem comes from the clone's contract file instead of the
//   '@deepseek-ai/dsh-tool-todo/client' type outlet.
// - Strings: the cloned 'trajectory' locale namespace carries no todo.*
//   keys, so the translator below holds the harness's own en values
//   verbatim (packages/client/ui-conversation/src/client/locales.ts).
// - TodoPanel.module.css is the harness module with the composer-dock
//   width math replaced by this pane's width (see the .css file).
// - Two glyphs: this host resolves the primitives client to its vendored
//   seam (messagebox-host/seam/primitives), which carries no
//   IconChecklistOutlineRegular / IconChevronUpOutlineRegular. The lead
//   icon is the seam's list glyph (IconFlatListOutlineRegular) and the
//   collapsed chevron is its IconChevronsUpDownOutlineRegular; StateDot
//   and the expanded chevron are the harness's own, unchanged.
import { useState } from 'react'
import type { TodoItem } from '../trajectory/contract/todo.d.ts'
import {
  IconChevronDownOutlineRegular, IconChevronsUpDownOutlineRegular, IconFlatListOutlineRegular, StateDot,
  type StateDotState,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import css from './TodoPanel.module.css'

export type TodoTranslate = (
  key: string,
  params?: Record<string, unknown>,
) => string

/* The harness's en strings for this panel, verbatim. */
const TODO_STRINGS: Record<string, string> = {
  'todo.title': 'To-dos',
  'todo.progress.done': '{done} completed',
  'todo.progress.active': '{active} in progress',
  'todo.progress.pending': '{pending} pending',
  'todo.status.completed': 'Completed',
  'todo.status.inProgress': 'In progress',
  'todo.status.pending': 'Pending',
}

export const todoT: TodoTranslate = (key, params) => {
  const template = TODO_STRINGS[key]
  if (template === undefined) return key
  return template.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) =>
    params !== undefined && name in params ? String(params[name]) : whole)
}

export interface TodoPanelProps {
  /** The session's current plan (empty renders nothing). */
  todos: readonly TodoItem[]
  /** Locale seat, passed down as a plain prop. */
  t: TodoTranslate
}

/** Local exhaustiveness helper — client packages do not depend on `dsh-llm`. */
/* v8 ignore next 3 -- closed-union backstop; only reached if status is forged */
function assertNever(value: never): never {
  throw new Error(`unreachable todo status: ${String(value)}`)
}

/** Map Todo lifecycle state onto the shared compact status language. */
function statusDotState(status: TodoItem['status']): StateDotState {
  switch (status) {
    case 'completed': return 'done'
    case 'in_progress': return 'ongoing'
    case 'pending': return 'idle'
    /* v8 ignore next -- closed TodoItem status union */
    default: return assertNever(status)
  }
}

/** Return the localized status announced beside one decorative marker. */
function statusLabel(status: TodoItem['status'], t: TodoPanelProps['t']): string {
  switch (status) {
    case 'completed': return t('todo.status.completed')
    case 'in_progress': return t('todo.status.inProgress')
    case 'pending': return t('todo.status.pending')
    /* v8 ignore next -- closed TodoItem status union */
    default: return assertNever(status)
  }
}

/** Header summary: "·"-joined per-status counts; zero-count segments are omitted as noise (a non-empty list keeps at least one). */
function progressLabel(todos: readonly TodoItem[], t: TodoPanelProps['t']): string {
  const done = todos.filter(item => item.status === 'completed').length
  const active = todos.filter(item => item.status === 'in_progress').length
  const pending = todos.length - done - active
  // En spaces (U+2002): HTML collapses runs of ASCII spaces, so widening the
  // separator breathing room needs a literal wide space.
  return [
    ...done > 0 ? [t('todo.progress.done', { done })] : [],
    ...active > 0 ? [t('todo.progress.active', { active })] : [],
    ...pending > 0 ? [t('todo.progress.pending', { pending })] : [],
  ].join('\u2002·\u2002')
}

export function TodoPanel({ todos, t }: TodoPanelProps) {
  const [collapsed, setCollapsed] = useState(true)
  if (todos.length === 0) return null

  return (
    <section className={css.root} data-testid="todo-panel" aria-label={t('todo.title')}>
      <div className={css.body}>
        <button
          type="button"
          className={css.header}
          aria-expanded={!collapsed}
          onClick={() => { setCollapsed(v => !v) }}
        >
          <span className={css.lead} aria-hidden><IconFlatListOutlineRegular /></span>
          <span className={css.title}>{t('todo.title')}</span>
          <span className={css.progress}>{progressLabel(todos, t)}</span>
          <span className={css.chevron} aria-hidden>
            {collapsed ? <IconChevronsUpDownOutlineRegular /> : <IconChevronDownOutlineRegular />}
          </span>
        </button>
        {!collapsed && (
          <ul className={css.list}>
            {todos.map(item => (
              <li key={item.content} className={css.item} data-status={item.status}>
                <span className={css.glyph} role="img" aria-label={statusLabel(item.status, t)}>
                  <StateDot state={statusDotState(item.status)} />
                </span>
                <span className={css.content}>{item.content}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
