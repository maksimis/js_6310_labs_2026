import { useId, useRef } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import styles from './Tabs.module.css'

export interface TabItem {
  id: string
  label: string
  content: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  tabs: TabItem[]
  activeTabId: string
  onTabChange: (tabId: string) => void
  ariaLabel: string
  className?: string
}

export function Tabs({ tabs, activeTabId, onTabChange, ariaLabel, className = '' }: TabsProps) {
  const instanceId = useId()
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const enabledTabs = tabs.filter(tab => !tab.disabled)
  const activeTab = enabledTabs.find(tab => tab.id === activeTabId) ?? enabledTabs[0]
  const rootClassName = [styles.tabs, className].filter(Boolean).join(' ')

  const getTabDomId = (tabId: string) => `${instanceId}-tab-${encodeURIComponent(tabId)}`
  const getPanelDomId = (tabId: string) => `${instanceId}-panel-${encodeURIComponent(tabId)}`

  const focusTab = (tabId: string) => {
    tabRefs.current.get(tabId)?.focus()
    onTabChange(tabId)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentTabId: string) => {
    if (enabledTabs.length < 2 && event.key !== 'Home' && event.key !== 'End') return

    const currentIndex = enabledTabs.findIndex(tab => tab.id === currentTabId)

    if (currentIndex < 0) return

    let targetIndex: number | null = null

    if (event.key === 'ArrowRight') {
      targetIndex = (currentIndex + 1) % enabledTabs.length
    } else if (event.key === 'ArrowLeft') {
      targetIndex = (currentIndex - 1 + enabledTabs.length) % enabledTabs.length
    } else if (event.key === 'Home') {
      targetIndex = 0
    } else if (event.key === 'End') {
      targetIndex = enabledTabs.length - 1
    }

    if (targetIndex === null) return

    event.preventDefault()
    focusTab(enabledTabs[targetIndex].id)
  }

  return (
    <div className={rootClassName}>
      <div className={styles.tabList} role="tablist" aria-label={ariaLabel} aria-orientation="horizontal">
        {tabs.map(tab => {
          const selected = activeTab?.id === tab.id
          const tabDomId = getTabDomId(tab.id)

          return (
            <button
              key={tab.id}
              ref={element => {
                if (element) tabRefs.current.set(tab.id, element)
                else tabRefs.current.delete(tab.id)
              }}
              id={tabDomId}
              className={styles.tab}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={getPanelDomId(tab.id)}
              tabIndex={selected ? 0 : -1}
              disabled={tab.disabled}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={event => handleKeyDown(event, tab.id)}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      {tabs.map(tab => {
        const selected = activeTab?.id === tab.id

        return (
          <div
            key={tab.id}
            id={getPanelDomId(tab.id)}
            className={styles.panel}
            role="tabpanel"
            aria-labelledby={getTabDomId(tab.id)}
            tabIndex={selected ? 0 : -1}
            hidden={!selected}
          >
            {tab.content}
          </div>
        )
      })}
    </div>
  )
}
