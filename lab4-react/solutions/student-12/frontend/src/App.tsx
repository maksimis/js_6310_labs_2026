import { useState } from 'react'

import { Tabs } from '@student-12/tabs-ui-library'

import type { TabItem } from '@student-12/tabs-ui-library'
import '@student-12/tabs-ui-library/style.css'

import './App.css'

const tabs: TabItem[] = [
  {
    id: 'overview',
    label: 'Обзор',
    content: (
      <div className="panel-content">
        <p className="eyebrow">ПЕРЕКЛЮЧАЙТЕ ВКЛАДКИ</p>
        <h2>Всё важное — рядом</h2>
        <p>Компонент Tabs показывает одну панель за раз и сообщает приложению о выборе пользователя через callback.</p>
        <div className="feature-row">
          <span className="feature-icon" aria-hidden="true">01</span>
          <div>
            <h3>Управление через props</h3>
            <p>Активная вкладка хранится в состоянии React-приложения.</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'keyboard',
    label: 'Клавиатура',
    content: (
      <div className="panel-content">
        <p className="eyebrow">ДОСТУПНАЯ НАВИГАЦИЯ</p>
        <h2>Пользуйтесь клавиатурой</h2>
        <p>Стрелки влево и вправо переключают фокус между доступными вкладками. Home и End переходят к первой и последней.</p>
        <div className="key-list" aria-label="Сочетания клавиш">
          <span><kbd>←</kbd><kbd>→</kbd> Перейти между вкладками</span>
          <span><kbd>Home</kbd> Первая вкладка</span>
          <span><kbd>End</kbd> Последняя вкладка</span>
        </div>
      </div>
    ),
  },
  {
    id: 'accessibility',
    label: 'Доступность',
    content: (
      <div className="panel-content">
        <p className="eyebrow">ARIA И ФОКУС</p>
        <h2>Семантика, понятная всем</h2>
        <p>Список вкладок, кнопки и панель имеют роли tablist, tab и tabpanel. Связи между вкладками и панелями заданы ARIA-атрибутами.</p>
        <div className="status-card">
          <span className="status-dot" aria-hidden="true" />
          <span>Активная вкладка объявляется скринридеру</span>
        </div>
      </div>
    ),
  },
]

function App() {
  const [activeTabId, setActiveTabId] = useState(() => {
    const requestedTabId = new URLSearchParams(window.location.search).get('tab')

    return tabs.some(tab => tab.id === requestedTabId) ? requestedTabId ?? 'overview' : 'overview'
  })

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Taba — на главную">
          <span className="brand-mark" aria-hidden="true">t</span>
          <span>Taba</span>
        </a>
        <span className="header-note">React UI component</span>
      </header>

      <main id="home" className="main-content">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">КОМПОНЕНТ ИЗ UI-КИТА</p>
          <h1 id="page-title">Tabs, которые держат контекст</h1>
          <p className="intro-copy">Компактная навигация для связанных разделов. Выберите вкладку или попробуйте клавиши со стрелками.</p>
        </section>

        <section className="demo-card" aria-label="Демонстрация компонента Tabs">
          <div className="demo-card-header">
            <div>
              <p className="eyebrow">ИНТЕРАКТИВНЫЙ ПРИМЕР</p>
              <h2>Возможности компонента</h2>
            </div>
            <span className="component-tag">Tabs</span>
          </div>
          <Tabs
            tabs={tabs}
            activeTabId={activeTabId}
            onTabChange={setActiveTabId}
            ariaLabel="Возможности компонента Tabs"
          />
          <div className="demo-card-footer">
            <span>Выбрана вкладка</span>
            <strong>{tabs.find(tab => tab.id === activeTabId)?.label ?? 'Обзор'}</strong>
          </div>
        </section>

        <p className="page-footnote">Переключение доступно мышью и клавиатурой.</p>
      </main>
    </div>
  )
}

export default App
