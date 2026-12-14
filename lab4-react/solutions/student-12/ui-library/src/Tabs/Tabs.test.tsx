import { fireEvent, render, screen } from '@testing-library/react'

import { Tabs } from './Tabs'

import type { TabItem } from './Tabs'

const tabs: TabItem[] = [
  { id: 'overview', label: 'Обзор', content: <p>Обзор проекта</p> },
  { id: 'disabled', label: 'Недоступно', content: <p>Недоступная вкладка</p>, disabled: true },
  { id: 'details', label: 'Подробности', content: <p>Детали проекта</p> },
]

describe('Tabs', () => {
  test('renders accessible tabs and the controlled active panel', () => {
    render(<Tabs tabs={tabs} activeTabId="details" onTabChange={jest.fn()} ariaLabel="Разделы проекта" />)

    const tabList = screen.getByRole('tablist', { name: 'Разделы проекта' })
    const activeTab = screen.getByRole('tab', { name: 'Подробности' })
    const panel = screen.getByRole('tabpanel')

    expect(tabList).toHaveAttribute('aria-orientation', 'horizontal')
    expect(activeTab).toHaveAttribute('aria-selected', 'true')
    expect(activeTab).toHaveAttribute('tabindex', '0')
    expect(panel).toHaveTextContent('Детали проекта')
    expect(panel).toHaveAttribute('aria-labelledby', activeTab.id)
    expect(activeTab).toHaveAttribute('aria-controls', panel.id)
    expect(screen.getByRole('tab', { name: 'Недоступно' })).toBeDisabled()
    screen.getAllByRole('tab').forEach(tab => {
      expect(document.getElementById(tab.getAttribute('aria-controls') ?? '')).toBeInTheDocument()
    })
  })

  test('requests controlled changes when a tab is clicked', () => {
    const onTabChange = jest.fn()

    render(<Tabs tabs={tabs} activeTabId="overview" onTabChange={onTabChange} ariaLabel="Разделы проекта" />)

    fireEvent.click(screen.getByRole('tab', { name: 'Подробности' }))

    expect(onTabChange).toHaveBeenCalledWith('details')
    expect(screen.getByRole('tab', { name: 'Обзор' })).toHaveAttribute('aria-selected', 'true')
  })

  test('moves right, skips disabled tabs, wraps around, and moves focus', () => {
    const onTabChange = jest.fn()

    render(<Tabs tabs={tabs} activeTabId="overview" onTabChange={onTabChange} ariaLabel="Разделы проекта" />)
    const overviewTab = screen.getByRole('tab', { name: 'Обзор' })

    overviewTab.focus()
    fireEvent.keyDown(overviewTab, { key: 'ArrowRight' })
    expect(onTabChange).toHaveBeenLastCalledWith('details')
    expect(screen.getByRole('tab', { name: 'Подробности' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Подробности' }), { key: 'ArrowRight' })
    expect(onTabChange).toHaveBeenLastCalledWith('overview')
    expect(overviewTab).toHaveFocus()
  })

  test('moves left and wraps to the last enabled tab', () => {
    const onTabChange = jest.fn()

    render(<Tabs tabs={tabs} activeTabId="overview" onTabChange={onTabChange} ariaLabel="Разделы проекта" />)
    const overviewTab = screen.getByRole('tab', { name: 'Обзор' })

    fireEvent.keyDown(overviewTab, { key: 'ArrowLeft' })

    expect(onTabChange).toHaveBeenCalledWith('details')
    expect(screen.getByRole('tab', { name: 'Подробности' })).toHaveFocus()
  })

  test('Home and End focus the first and last enabled tabs', () => {
    const onTabChange = jest.fn()

    render(<Tabs tabs={tabs} activeTabId="overview" onTabChange={onTabChange} ariaLabel="Разделы проекта" />)
    const detailsTab = screen.getByRole('tab', { name: 'Подробности' })

    fireEvent.keyDown(detailsTab, { key: 'Home' })
    expect(onTabChange).toHaveBeenLastCalledWith('overview')
    expect(screen.getByRole('tab', { name: 'Обзор' })).toHaveFocus()

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Обзор' }), { key: 'End' })
    expect(onTabChange).toHaveBeenLastCalledWith('details')
    expect(detailsTab).toHaveFocus()
  })

  test('ignores unrelated keys and does not change disabled tabs', () => {
    const onTabChange = jest.fn()

    render(<Tabs tabs={tabs} activeTabId="overview" onTabChange={onTabChange} ariaLabel="Разделы проекта" />)

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Обзор' }), { key: 'Enter' })
    fireEvent.click(screen.getByRole('tab', { name: 'Недоступно' }))

    expect(onTabChange).not.toHaveBeenCalled()
  })

  test('uses the first enabled tab when the controlled active ID is invalid', () => {
    render(<Tabs tabs={tabs} activeTabId="missing" onTabChange={jest.fn()} ariaLabel="Разделы проекта" />)

    expect(screen.getByRole('tab', { name: 'Обзор' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Обзор проекта')
  })

  test('renders an empty tab list when no tabs are provided', () => {
    render(<Tabs tabs={[]} activeTabId="missing" onTabChange={jest.fn()} ariaLabel="Пустые разделы" />)

    expect(screen.getByRole('tablist', { name: 'Пустые разделы' })).toBeInTheDocument()
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument()
  })

  test('handles a single enabled tab and an all-disabled list', () => {
    const onTabChange = jest.fn()
    const singleTab: TabItem[] = [{ id: 'only', label: 'Единственная', content: <p>Одна панель</p> }]
    const { rerender } = render(
      <Tabs tabs={singleTab} activeTabId="only" onTabChange={onTabChange} ariaLabel="Одна вкладка" />,
    )
    const singleButton = screen.getByRole('tab', { name: 'Единственная' })

    fireEvent.keyDown(singleButton, { key: 'ArrowRight' })
    expect(onTabChange).not.toHaveBeenCalled()

    fireEvent.keyDown(singleButton, { key: 'Home' })
    expect(onTabChange).toHaveBeenLastCalledWith('only')

    fireEvent.keyDown(singleButton, { key: 'End' })
    expect(onTabChange).toHaveBeenLastCalledWith('only')

    rerender(
      <Tabs
        tabs={[{ ...singleTab[0], disabled: true }]}
        activeTabId="only"
        onTabChange={onTabChange}
        ariaLabel="Все вкладки недоступны"
      />,
    )
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Единственная' }), { key: 'Home' })
    expect(onTabChange).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument()
  })
})
