
import { createBoard, revealCell, toggleFlag, checkWin, countFlags } from '../src/utils/math.js';
import { renderBoard, parseCoord } from '../src/utils/index.js';

describe('Math Utils', () => {
  test('createBoard создает поле 9x9', () => {
    const board = createBoard(9, 9, 10);
    expect(board.cells.length).toBe(81);
    expect(board.cells.filter(c => c.mine).length).toBe(10);
  });

  test('revealCell открывает безопасную клетку', () => {
    const board = createBoard(2, 2, 1);
    const safeIndex = board.cells.findIndex(c => !c.mine);
    const row = Math.floor(safeIndex / 2);
    const col = safeIndex % 2;
    const result = revealCell(board, row, col);
    expect(result.hitMine).toBe(false);
    expect(board.cells[safeIndex].revealed).toBe(true);
  });

  test('toggleFlag ставит и снимает флаг', () => {
    const board = createBoard(9, 9, 10);
    toggleFlag(board, 0, 0);
    expect(board.cells[0].flagged).toBe(true);
    toggleFlag(board, 0, 0);
    expect(board.cells[0].flagged).toBe(false);
  });

  test('checkWin возвращает true при победе', () => {
    const board = createBoard(2, 2, 1);
    board.cells.forEach((c) => {
      if (!c.mine) c.revealed = true;
    });
    expect(checkWin(board)).toBe(true);
  });

  test('countFlags считает установленные флаги', () => {
    const board = createBoard(9, 9, 10);
    toggleFlag(board, 0, 0);
    toggleFlag(board, 1, 1);
    expect(countFlags(board)).toBe(2);
  });

  test('renderBoard и parseCoord работают', () => {
    const board = createBoard(3, 3, 1);
    expect(renderBoard(board)).toContain('a b c');
    expect(parseCoord('b2', 9, 9)).toEqual({ row: 1, col: 1 });
    expect(parseCoord('bad', 9, 9)).toBeNull();
  });
});