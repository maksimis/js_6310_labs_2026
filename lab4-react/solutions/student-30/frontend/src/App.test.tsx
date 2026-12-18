import { render, screen } from '@testing-library/react'
import { App } from './App'

describe('App', () => {
  it('renders title', () => {
    render(<App />)
    expect(screen.getByText(/UI-библиотека/i)).toBeTruthy()
  })

  it('renders board sections', () => {
    render(<App />)
    expect(screen.getAllByText(/MinesweeperBoard/i).length).toBeGreaterThan(0)
  })

  it('renders status panel sections', () => {
    render(<App />)
    expect(screen.getAllByText(/StatusPanel/i).length).toBeGreaterThan(0)
  })
})