import { jest, describe, it, expect } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react'

import { Button } from './Button'
import { Card, MinesweeperBoard, StatusPanel } from '../Card/Card'
import type { CellData, GameStatus } from '../Card/Card'

describe('Button', () => {
  it('renders children', () => {
    render(<Button onClick={() => {}}>Click</Button>)
    expect(screen.getByText('Click')).toBeTruthy()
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

    expect(screen.getByLabelText('cell 1 1')).toBeTruthy()
  })
})

const hidden: CellData = { state: 'hidden', value: 'empty' }
const revealed1: CellData = { state: 'revealed', value: 1 }
const revealedEmpty: CellData = { state: 'revealed', value: 'empty' }
const mine: CellData = { state: 'revealed', value: 'mine' }
const flagged: CellData = { state: 'flagged', value: 'mine' }

const board: CellData[][] = [
  [hidden, revealed1, revealedEmpty],
  [flagged, mine, hidden]
]

describe('Card', () => {
  it('renders children', () => {
    render(
      <Card>
        <span>Content</span>
      </Card>
    )

    expect(screen.getByText('Content')).toBeTruthy()
  })

  it('renders title', () => {
    render(
      <Card title="Заголовок">
        <span>Content</span>
      </Card>
    )

    expect(screen.getByText('Заголовок')).toBeTruthy()
  })
})

describe('MinesweeperBoard', () => {
  it('renders all cells', () => {
    render(<MinesweeperBoard board={board} />)

    expect(screen.getAllByRole('button')).toHaveLength(6)
  })

  it('shows content for each state', () => {
    render(<MinesweeperBoard board={board} />)

    expect(screen.getByText('1')).toBeTruthy()
    expect(screen.getByText('🚩')).toBeTruthy()
    expect(screen.getByText('💣')).toBeTruthy()
  })

  it('calls onCellClick with coordinates', () => {
    const onCellClick = jest.fn()

    render(<MinesweeperBoard board={board} onCellClick={onCellClick} />)
    fireEvent.click(screen.getAllByRole('button')[0]!)

    expect(onCellClick).toHaveBeenCalledWith(0, 0)
  })

  it('calls onCellRightClick with coordinates', () => {
    const onCellRightClick = jest.fn()

    render(<MinesweeperBoard board={board} onCellRightClick={onCellRightClick} />)
    fireEvent.contextMenu(screen.getAllByRole('button')[0]!)

    expect(onCellRightClick).toHaveBeenCalledWith(0, 0)
  })

  it('respects disabled prop', () => {
    const onCellClick = jest.fn()

    render(<MinesweeperBoard board={board} onCellClick={onCellClick} disabled />)
    fireEvent.click(screen.getAllByRole('button')[0]!)

    expect(onCellClick).not.toHaveBeenCalled()
  })

  it('renders empty board', () => {
    render(<MinesweeperBoard board={[]} />)

    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('applies cellSize', () => {
    render(<MinesweeperBoard board={board} cellSize="lg" />)

    expect(screen.getAllByRole('button')[0]!.style.width).toBe('40px')
  })
})

describe('StatusPanel', () => {
  it('renders timer, mines and status', () => {
    render(<StatusPanel time={5} minesLeft={3} status="playing" />)

    expect(screen.getByText(/5s/)).toBeTruthy()
    expect(screen.getByText(/3/)).toBeTruthy()
    expect(screen.getByText('Игра идёт')).toBeTruthy()
  })

  it('renders all status labels', () => {
    const statuses: GameStatus[] = ['idle', 'playing', 'won', 'lost']

    statuses.forEach((status) => {
      const { unmount } = render(<StatusPanel time={0} minesLeft={0} status={status} />)

      expect(screen.getByLabelText('status')).toBeTruthy()
      unmount()
    })
  })

  it('calls onNewGame when button clicked', () => {
    const onNewGame = jest.fn()

    render(<StatusPanel time={0} minesLeft={0} status="idle" onNewGame={onNewGame} />)
    fireEvent.click(screen.getByText('Новая игра'))

    expect(onNewGame).toHaveBeenCalledTimes(1)
  })

  it('disables button when disabled', () => {
    const onNewGame = jest.fn()

    render(<StatusPanel time={0} minesLeft={0} status="lost" disabled onNewGame={onNewGame} />)
    fireEvent.click(screen.getByText('Новая игра'))

    expect(onNewGame).not.toHaveBeenCalled()
  })
})