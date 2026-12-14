import { render, screen } from '@testing-library/react'
import { App } from './App'

describe('App', () => {
  it('renders title', () => {
    render(<App />)
    expect(screen.getByText('Сапёр')).toBeInTheDocument()
  })

  it('renders new game button', () => {
    render(<App />)
    expect(screen.getByText('Новая игра')).toBeInTheDocument()
  })

  it('renders 81 cells', () => {
    render(<App />)
    expect(screen.getAllByRole('button')).toHaveLength(82)
  })
})