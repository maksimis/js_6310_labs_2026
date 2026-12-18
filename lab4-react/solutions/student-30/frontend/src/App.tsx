import { useState } from 'react'
import {
  Card,
  MinesweeperBoard,
  StatusPanel
} from 'ui-library'
import type {
  CellData,
  GameStatus
} from 'ui-library'
import './App.css'

const hidden: CellData = { state: 'hidden', value: 'empty' }
const revealed1: CellData = { state: 'revealed', value: 1 }
const revealed2: CellData = { state: 'revealed', value: 2 }
const mine: CellData = { state: 'revealed', value: 'mine' }
const flagged: CellData = { state: 'flagged', value: 'mine' }

const smallBoard: CellData[][] = [
  [hidden, revealed1, hidden],
  [flagged, revealed2, hidden],
  [hidden, hidden, mine]
]

const emptyBoard: CellData[][] = []

const oneCellBoard: CellData[][] = [[hidden]]

const longRowBoard: CellData[][] = [
  [hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden]
]

const sizes: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg']

export function App(): JSX.Element {
  const [clicks, setClicks] = useState(0)
  const [status, setStatus] = useState<GameStatus>('idle')

  return (
    <div className="app">
      <h1>UI-библиотека «Сапёр» — витрина компонентов</h1>

      <Card title="MinesweeperBoard — размеры (sm / md / lg)">
        {sizes.map((size) => (
          <div key={size} style={{ marginBottom: 16 }}>
            <p>Размер: {size}</p>
            <MinesweeperBoard board={smallBoard} cellSize={size} />
          </div>
        ))}
      </Card>

      <Card title="MinesweeperBoard — состояния клеток">
        <p>Закрыта, открыта (число), флаг, мина</p>
        <MinesweeperBoard board={smallBoard} />
      </Card>

      <Card title="MinesweeperBoard — пустые данные">
        <MinesweeperBoard board={emptyBoard} />
      </Card>

      <Card title="MinesweeperBoard — одна клетка">
        <MinesweeperBoard board={oneCellBoard} />
      </Card>

      <Card title="MinesweeperBoard — длинный ряд (12 клеток)">
        <MinesweeperBoard board={longRowBoard} />
      </Card>

      <Card title="MinesweeperBoard — интерактивный пример (клик = счётчик)">
        <p>Кликов: {clicks}</p>
        <MinesweeperBoard
          board={smallBoard}
          onCellClick={() => setClicks((c) => c + 1)}
          onCellRightClick={() => setClicks((c) => c + 1)}
        />
      </Card>

      <Card title="StatusPanel — все статусы">
        {(['idle', 'playing', 'won', 'lost'] as GameStatus[]).map((s) => (
          <div key={s} style={{ marginBottom: 8 }}>
            <p>Статус: {s}</p>
            <StatusPanel time={42} minesLeft={7} status={s} />
          </div>
        ))}
      </Card>

      <Card title="StatusPanel — интерактивный пример">
        <p>Текущий статус: {status}</p>
        <StatusPanel
          time={10}
          minesLeft={5}
          status={status}
          onNewGame={() => setStatus('playing')}
        />
      </Card>

      <Card title="StatusPanel — отключён (disabled)">
        <StatusPanel time={0} minesLeft={0} status="lost" disabled />
      </Card>
    </div>
  )
}