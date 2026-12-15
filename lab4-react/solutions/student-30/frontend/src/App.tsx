import { useCallback, useEffect, useState } from 'react'
import { Button, Card } from 'ui-library'
import './App.css'

type CellState = 'hidden' | 'revealed' | 'flagged'
type CellValue = 'empty' | 'mine' | number
type GameStatus = 'idle' | 'playing' | 'won' | 'lost'

interface CellData {
  state: CellState
  value: CellValue
  hasMine: boolean
  adjacent: number
}

const ROWS = 9
const COLS = 9
const MINES = 10

function createEmptyBoard(): CellData[][] {
  return Array.from({ length: ROWS }, (): CellData[] =>
    Array.from({ length: COLS }, (): CellData => ({
      state: 'hidden' as const,
      value: 'empty' as CellValue,
      hasMine: false,
      adjacent: 0
    }))
  )
}

function buildBoard(): CellData[][] {
  const board = createEmptyBoard()
  const total = ROWS * COLS
  const indices = Array.from({ length: total }, (_, i): number => i)
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = indices[i]
    indices[i] = indices[j]
    indices[j] = tmp
  }
  for (let i = 0; i < MINES; i++) {
    const idx = indices[i]
    const r = Math.floor(idx / COLS)
    const c = idx % COLS
    board[r][c].hasMine = true
    board[r][c].value = 'mine'
  }
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c].hasMine) continue
      let count = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].hasMine) {
            count++
          }
        }
      }
      board[r][c].adjacent = count
      board[r][c].value = count === 0 ? 'empty' : count
    }
  }
  return board
}

export function App(): JSX.Element {
  const [board, setBoard] = useState<CellData[][]>(() => buildBoard())
  const [status, setStatus] = useState<GameStatus>('idle')
  const [time, setTime] = useState(0)

  useEffect(() => {
    if (status !== 'playing') return
    const interval = setInterval(() => setTime((t): number => t + 1), 1000)
    return () => clearInterval(interval)
  }, [status])

  const flags = board.flat().filter((c): boolean => c.state === 'flagged').length
  const minesLeft = MINES - flags

  const reset = useCallback((): void => {
    setBoard(buildBoard())
    setStatus('idle')
    setTime(0)
  }, [])

  const revealFlood = (newBoard: CellData[][], startR: number, startC: number): void => {
    const stack: [number, number][] = [[startR, startC]]
    while (stack.length > 0) {
      const item = stack.pop()
      if (!item) continue
      const [cr, cc] = item
      const cell = newBoard[cr][cc]
      if (cell.state !== 'hidden' || cell.hasMine) continue
      cell.state = 'revealed'
      if (cell.adjacent === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = cr + dr
            const nc = cc + dc
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
              stack.push([nr, nc])
            }
          }
        }
      }
    }
  }

  const handleCellClick = (r: number, c: number): void => {
    if (status === 'won' || status === 'lost') return
    const cell = board[r][c]
    if (cell.state !== 'hidden') return

    const newBoard = board.map((row): CellData[] => row.map((cl): CellData => ({ ...cl })))

    if (status === 'idle') setStatus('playing')

    if (cell.hasMine) {
      for (const row of newBoard) {
        for (const cl of row) {
          if (cl.hasMine) cl.state = 'revealed'
        }
      }
      setBoard(newBoard)
      setStatus('lost')
      return
    }

    revealFlood(newBoard, r, c)
    setBoard(newBoard)

    const isWin = newBoard.every((row): boolean =>
      row.every((cl): boolean => cl.hasMine || cl.state === 'revealed')
    )
    if (isWin) setStatus('won')
  }

  const handleRightClick = (e: React.MouseEvent, r: number, c: number): void => {
    e.preventDefault()
    if (status === 'won' || status === 'lost') return
    const cell = board[r][c]
    if (cell.state === 'revealed') return

    const newBoard = board.map((row): CellData[] => row.map((cl): CellData => ({ ...cl })))
    newBoard[r][c].state = cell.state === 'flagged' ? 'hidden' : 'flagged'
    setBoard(newBoard)
    if (status === 'idle') setStatus('playing')
  }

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

  const statusText =
    status === 'won' ? 'Победа!' : status === 'lost' ? 'Поражение' : status === 'playing' ? 'Игра идёт' : 'Готов'

  return (
    <div className="app">
      <h1>Сапёр</h1>
      <Card title="Статус">
        <div className="statusRow">
          <span>⏱ {time}s</span>
          <span>💣 {minesLeft}</span>
          <span>{statusText}</span>
          <Button onClick={reset}>Новая игра</Button>
        </div>
      </Card>
      <Card>
        <div className="board" style={{ gridTemplateColumns: `repeat(${COLS}, 32px)` }}>
          {board.map((row, r): JSX.Element[] =>
            row.map((cell, c): JSX.Element => (
              <Button
                key={`${r}-${c}`}
                variant={getVariant(cell)}
                onClick={() => handleCellClick(r, c)}
                onContextMenu={(e) => handleRightClick(e, r, c)}
                ariaLabel={`cell ${r} ${c}`}
              >
                {getContent(cell)}
              </Button>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}