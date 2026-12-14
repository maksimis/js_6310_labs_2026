import { jest, describe, it, expect } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from './Button'

describe('Button', () => {
  it('renders children', () => {
    render(<Button onClick={() => {}}>Click</Button>)
    expect(screen.getByText('Click')).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick}>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', () => {
    const handleClick = jest.fn()
    render(<Button onClick={handleClick} disabled>Click</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('applies variant class', () => {
    render(<Button onClick={() => {}} variant="cell">Cell</Button>)
    const btn = screen.getByRole('button')
    expect(btn.className).toContain('cell')
  })

  it('calls onContextMenu on right click', () => {
    const handleContext = jest.fn((e: React.MouseEvent) => e.preventDefault())
    render(
      <Button onClick={() => {}} onContextMenu={handleContext}>
        Cell
      </Button>
    )
    fireEvent.contextMenu(screen.getByRole('button'))
    expect(handleContext).toHaveBeenCalledTimes(1)
  })

  it('renders with aria-label', () => {
    render(
      <Button onClick={() => {}} ariaLabel="cell 1 1">
        Cell
      </Button>
    )
    expect(screen.getByLabelText('cell 1 1')).toBeInTheDocument()
  })
})