import type { ReactNode } from 'react'
import './Card.css'

export interface CardProps {
  readonly children: ReactNode
  readonly title?: string
}

export function Card({ children, title }: CardProps): JSX.Element {
  return (
    <div className="card">
      {title && <h2 className="cardTitle">{title}</h2>}
      <div className="cardContent">{children}</div>
    </div>
  )
}

export type CellState = 'hidden' | 'revealed' | 'flagged'
export type CellValue = 'empty' | 'mine' | number

export interface CellData {
  readonly state: CellState
  readonly value: CellValue
}

export interface MinesweeperBoardProps {
  readonly board: ReadonlyArray<ReadonlyArray<CellData>>
  readonly cellSize?: 'sm' | 'md' | 'lg'
  readonly disabled?: boolean
  readonly onCellClick?: (row: number, col: number) => void
  readonly onCellRightClick?: (row: number, col: number) => void
}

const CELL_SIZE_MAP: Record<'sm' | 'md' | 'lg', number> = {
  sm: 24,
  md: 32,
  lg: 40
}

export function MinesweeperBoard({
  board,
  cellSize = 'md',
  disabled = false,
  onCellClick,
  onCellRightClick
}: MinesweeperBoardProps): JSX.Element {
  const size = CELL_SIZE_MAP[cellSize]
  const cols = board[0]?.length ?? 0

  const getContent = (cell: CellData): string => {
    if (cell.state === 'flagged') return '🚩'
    if (cell.state === 'hidden') return ''
    if (cell.value === 'mine') return '💣'
    if (cell.value === 'empty') return ''
    return String(cell.value)
  }

  const getVariant = (cell: CellData): 'cell' | 'cellRevealed' | 'flagged' => {
    if (cell.state === 'revealed') return 'cellRevealed'
    if (cell.state === 'flagged') return 'flagged'
    return 'cell'
  }

  return (
    <div
      className="ms-board"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${size}px)`,
        gap: '2px',
        opacity: disabled ? 0.6 : 1
      }}
    >
      {board.map((row, r) =>
        row.map((cell, c) => (
          <button
            key={`${r}-${c}`}
            type="button"
            disabled={disabled}
            className={`ms-cell ms-cell--${getVariant(cell)}`}
            style={{ width: size, height: size, fontSize: size * 0.5 }}
            onClick={() => onCellClick?.(r, c)}
            onContextMenu={(e) => {
              e.preventDefault()
              onCellRightClick?.(r, c)
            }}
            aria-label={`cell ${r} ${c}`}
          >
            {getContent(cell)}
          </button>
        ))
      )}
    </div>
  )
}

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost'

export interface StatusPanelProps {
  readonly time: number
  readonly minesLeft: number
  readonly status: GameStatus
  readonly onNewGame?: () => void
  readonly disabled?: boolean
}

const STATUS_LABEL: Record<GameStatus, string> = {
  idle: 'Готов к игре',
  playing: 'Игра идёт',
  won: 'Победа!',
  lost: 'Поражение'
}

export function StatusPanel({
  time,
  minesLeft,
  status,
  onNewGame,
  disabled = false
}: StatusPanelProps): JSX.Element {
  return (
    <div className="status-panel">
      <div className="status-panel__item" aria-label="timer">
        ⏱ {time}s
      </div>
      <div className="status-panel__item" aria-label="mines">
        💣 {minesLeft}
      </div>
      <div className="status-panel__item" aria-label="status">
        {STATUS_LABEL[status]}
      </div>
      <button
        type="button"
        className="status-panel__button"
        onClick={onNewGame}
        disabled={disabled}
      >
        Новая игра
      </button>
    </div>
  )
}