import { fireEvent, render, screen } from '@testing-library/react'

import App from './App'

describe('Tabs showcase', () => {
  test('renders the controlled tabs and the initial panel', () => {
    render(<App />)

    expect(screen.getByRole('tablist', { name: 'Возможности компонента Tabs' })).toBeInTheDocument()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Всё важное — рядом')
    expect(screen.getByText('Обзор', { selector: 'strong' })).toBeInTheDocument()
  })

  test('updates the active tab from the library callback', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('tab', { name: 'Клавиатура' }))

    expect(screen.getByRole('tabpanel')).toHaveTextContent('Пользуйтесь клавиатурой')
    expect(screen.getByText('Клавиатура', { selector: 'strong' })).toBeInTheDocument()
  })

  test('can open the keyboard panel from a demo URL parameter', () => {
    window.history.replaceState({}, '', '/?tab=keyboard')
    render(<App />)

    expect(screen.getByRole('tabpanel')).toHaveTextContent('Пользуйтесь клавиатурой')

    window.history.replaceState({}, '', '/')
  })
})
