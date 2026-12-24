import { useState } from 'react'
import {
  Button,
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
const revealedEmpty: CellData = { state: 'revealed', value: 'empty' }
const revealed1: CellData = { state: 'revealed', value: 1 }
const revealed2: CellData = { state: 'revealed', value: 2 }
const mine: CellData = { state: 'revealed', value: 'mine' }
const flagged: CellData = { state: 'flagged', value: 'mine' }

const smallBoard: CellData[][] = [
  [hidden, revealed1, revealedEmpty],
  [flagged, revealed2, hidden],
  [hidden, hidden, mine]
]

const emptyBoard: CellData[][] = []
const oneCellBoard: CellData[][] = [[hidden]]

const longRowBoard: CellData[][] = [
  [hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden, hidden]
]

const sizes: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg']
const variants: Array<'primary' | 'cell' | 'cellRevealed' | 'flagged' | 'ghost'> = [
  'primary', 'cell', 'cellRevealed', 'flagged', 'ghost'
]

export function App(): JSX.Element {
  const [clicks, setClicks] = useState(0)
  const [status, setStatus] = useState<GameStatus>('idle')

  return (
    <div className="app">
      <h1>UI-библиотека «Сапёр» — витрина компонентов</h1>

      {/* ================= Button ================= */}
      <Card title="Button — варианты (variant)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {variants.map((v) => (
            <div key={v}>
              <p>variant: {v}</p>
              <Button variant={v}>{v}</Button>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Button — размеры (size)">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {sizes.map((s) => (
            <div key={s}>
              <p>size: {s}</p>
              <Button size={s}>{s}</Button>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Button — состояния (disabled)">
        <div style={{ display: 'flex', gap: 8 }}>
          <div>
            <p>enabled</p>
            <Button>Click</Button>
          </div>
          <div>
            <p>disabled</p>
            <Button disabled>Click</Button>
          </div>
        </div>
      </Card>

      <Card title="Button — интерактивный пример (клик = счётчик)">
        <p>Кликов по кнопке: {clicks}</p>
        <Button onClick={() => setClicks((c) => c + 1)}>Нажми меня</Button>
      </Card>

      {/* ================= Card ================= */}
      <Card title="Card — без заголовка">
        <p>Содержимое карточки без title.</p>
      </Card>

      <Card title="Card — с заголовком">
        <p>Содержимое карточки с заголовком.</p>
      </Card>

      <Card title="Card — вложенные карточки">
        <Card title="Вложенная карточка 1">
          <p>Текст внутри вложенной карточки.</p>
        </Card>
        <Card title="Вложенная карточка 2">
          <p>Ещё один пример вложенности.</p>
        </Card>
      </Card>

      {/* ================= MinesweeperBoard ================= */}
      <Card title="MinesweeperBoard — размеры (sm / md / lg)">
        {sizes.map((size) => (
          <div key={size} style={{ marginBottom: 16 }}>
            <p>cellSize: {size}</p>
            <MinesweeperBoard board={smallBoard} cellSize={size} />
          </div>
        ))}
      </Card>

      <Card title="MinesweeperBoard — состояния клеток">
        <p>
          Закрыта (hidden), открыта с числом (1, 2), открыта пустая (revealedEmpty),
          флаг (flagged), мина (mine)
        </p>
        <MinesweeperBoard board={smallBoard} />
      </Card>

      <Card title="MinesweeperBoard — пустые данные (board: [])">
        <MinesweeperBoard board={emptyBoard} />
      </Card>

      <Card title="MinesweeperBoard — одна клетка">
        <MinesweeperBoard board={oneCellBoard} />
      </Card>

      <Card title="MinesweeperBoard — длинный ряд (12 клеток)">
        <MinesweeperBoard board={longRowBoard} />
      </Card>

      <Card title="MinesweeperBoard — disabled">
        <MinesweeperBoard board={smallBoard} disabled />
      </Card>

      <Card title="MinesweeperBoard — интерактивный пример (клик = счётчик)">
        <p>Кликов по клеткам: {clicks}</p>
        <MinesweeperBoard
          board={smallBoard}
          onCellClick={() => setClicks((c) => c + 1)}
          onCellRightClick={() => setClicks((c) => c + 1)}
        />
      </Card>

      {/* ================= StatusPanel ================= */}
      <Card title="StatusPanel — все статусы">
        {(['idle', 'playing', 'won', 'lost'] as GameStatus[]).map((s) => (
          <div key={s} style={{ marginBottom: 8 }}>
            <p>status: {s}</p>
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

      <Card title="StatusPanel — disabled">
        <StatusPanel time={0} minesLeft={0} status="lost" disabled />
      </Card>
    </div>
  )
}