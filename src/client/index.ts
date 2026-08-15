/**
 * @bryan-cmf/dsh-vector-memory — Client half.
 *
 * Registers a 「記憶」view tab (order 30, right of chat / 軌跡 / 觀測) showing
 * this session's memory activity — saved and searched items — from the
 * `memActivity` session projection.
 */
import { createElement, type CSSProperties, type ReactNode } from 'react'

const name = 'vector-memory-client'
const inject = ['slots']

interface SlotsService {
  inject(key: string, fn: () => unknown): unknown
  register(registration: unknown, component: unknown): unknown
}
interface ClientCtx {
  slots: SlotsService
}
interface ViewProps {
  useProjection?: <K extends string>(key: K) => unknown
}
interface ActivityItem {
  seq: number
  kind: string
  text: string
  ok: boolean
}
interface MemActivity {
  items: ActivityItem[]
}

const page: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 20px', fontSize: 13, color: 'var(--dsw-alias-label-primary)' }
const card: CSSProperties = { background: 'var(--dsw-alias-bg-layer-1)', border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 10, padding: '12px 14px' }
const cardTitle: CSSProperties = { fontSize: 12, fontWeight: 600, marginBottom: 8, color: 'var(--dsw-alias-label-secondary)' }
const row: CSSProperties = { display: 'flex', alignItems: 'flex-start', gap: 8, padding: '5px 0', borderBottom: '1px solid var(--dsw-alias-border-l1)' }
const kindBadge: CSSProperties = { minWidth: 44, textAlign: 'center', fontSize: 11, padding: '2px 6px', borderRadius: 6, whiteSpace: 'nowrap' }
const saveBadge: CSSProperties = { ...kindBadge, background: 'var(--dsw-alias-bg-layer-2)', color: 'var(--dsw-alias-brand-primary)', border: '1px solid var(--dsw-alias-brand-primary)' }
const searchBadge: CSSProperties = { ...kindBadge, background: 'var(--dsw-alias-bg-layer-2)', color: 'var(--dsw-alias-label-secondary)', border: '1px solid var(--dsw-alias-border-l1)' }
const okColor: CSSProperties = { color: 'var(--dsw-alias-state-success-primary)' }
const errColor: CSSProperties = { color: 'var(--dsw-alias-state-error-primary)' }

function itemRow(item: ActivityItem): ReactNode {
  const isSave = item.kind === 'mem_save'
  return createElement(
    'div',
    { key: String(item.seq), style: row },
    createElement('span', { style: isSave ? saveBadge : searchBadge }, isSave ? '存' : '查'),
    createElement('span', { style: { flex: 1, wordBreak: 'break-word' } }, item.text === '' ? '(空)' : item.text),
    createElement('span', { style: item.ok ? okColor : errColor }, item.ok ? '✓' : '✗'),
  )
}

function apply(ctx: ClientCtx): void {
  ctx.slots.inject('conversation.view', () => ctx.slots.register(
    { name: 'conversation.view', id: 'memory', order: 30, label: '記憶' },
    (props: ViewProps) => {
      const activity = props.useProjection ? (props.useProjection('memActivity') as MemActivity | undefined) : undefined
      if (!activity) {
        return createElement('div', { style: page }, '記憶活動尚未就緒(memActivity 投影未回填)…')
      }
      const saves = activity.items.filter((i) => i.kind === 'mem_save').length
      const searches = activity.items.filter((i) => i.kind === 'mem_search').length
      const recent = activity.items.slice().reverse().slice(0, 30)
      return createElement('div', { style: page },
        createElement('div', { style: card },
          createElement('div', { style: cardTitle }, `本 session 記憶活動:存 ${saves} · 查 ${searches}`),
          ...(recent.length === 0
            ? [createElement('div', { key: 'none', style: { color: 'var(--dsw-alias-label-secondary)' } }, '尚無記憶活動——讓模型呼叫 mem_save / mem_search 即可在這裡看到')]
            : recent.map(itemRow)),
        ),
        createElement('div', { style: card },
          createElement('div', { style: cardTitle }, '說明'),
          createElement('div', { style: { color: 'var(--dsw-alias-label-secondary)', lineHeight: 1.6 } },
            '記憶儲存在 DSH storageDomain(vector-memory 域),跨 session、跨重啟持久。v1 檢索為關鍵詞相關度 + 新鮮度加權;向量檢索(v2)可插接。'),
        ),
      )
    },
  ))
}

export { apply, inject, name }
