
export const DIFFICULTIES = {
  small: { rows: 9, cols: 9, mines: 10 },
  large: { rows: 16, cols: 16, mines: 40 },
};

export function createBoard(rows, cols, mineCount) {
  const total = rows * cols;
  const cells = Array.from({ length: total }, () => ({
    mine: false,
    revealed: false,
    flagged: false,
    adjacent: 0,
  }));

  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  for (let i = 0; i < mineCount; i++) {
    cells[indices[i]].mine = true;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (cells[idx].mine) continue;
      cells[idx].adjacent = countAdjacentMines(cells, r, c, rows, cols);
    }
  }

  return { rows, cols, cells, mineCount, startedAt: Date.now() };
}

function countAdjacentMines(cells, row, col, rows, cols) {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        if (cells[nr * cols + nc].mine) count++;
      }
    }
  }
  return count;
}

export function revealCell(board, row, col) {
  const { rows, cols, cells } = board;
  const idx = row * cols + col;
  const cell = cells[idx];

  if (cell.revealed || cell.flagged) return { hitMine: false };
  if (cell.mine) {
    cell.revealed = true;
    return { hitMine: true };
  }

  const stack = [[row, col]];
  while (stack.length > 0) {
    const [r, c] = stack.pop();
    const i = r * cols + c;
    const current = cells[i];
    if (current.revealed || current.flagged || current.mine) continue;
    current.revealed = true;
    
    if (current.adjacent === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            const ni = nr * cols + nc;
            if (!cells[ni].revealed && !cells[ni].flagged && !cells[ni].mine) {
              stack.push([nr, nc]);
            }
          }
        }
      }
    }
  }
  return { hitMine: false };
}

export function toggleFlag(board, row, col) {
  const cell = board.cells[row * board.cols + col];
  if (!cell.revealed) cell.flagged = !cell.flagged;
  return board;
}

export function checkWin(board) {
  return board.cells.every((cell) => cell.mine || cell.revealed);
}

export function countFlags(board) {
  return board.cells.filter((c) => c.flagged).length;
}