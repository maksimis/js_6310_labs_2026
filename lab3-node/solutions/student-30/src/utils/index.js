export function renderBoard(board) {
  const { rows, cols, cells } = board;
  const header = '   ' + Array.from({ length: cols }, (_, i) =>
    String.fromCharCode(97 + i)
  ).join(' ');
  const lines = [header];

  for (let r = 0; r < rows; r++) {
    let line = String(r + 1).padStart(2, ' ') + ' ';
    for (let c = 0; c < cols; c++) {
      const cell = cells[r * cols + c];
      if (cell.revealed) {
        line += cell.mine ? '*' : cell.adjacent === 0 ? '.' : String(cell.adjacent);
      } else if (cell.flagged) {
        line += '🚩';
      } else {
        line += '□';
      }
      line += ' ';
    }
    lines.push(line.trimEnd());
  }
  return lines.join('\n');
}

export function parseCoord(input, rows, cols) {
  const match = /^([a-z])(\d+)$/i.exec(input.trim());
  if (!match) return null;
  const col = match[1].toLowerCase().charCodeAt(0) - 97;
  const row = parseInt(match[2], 10) - 1;
  if (row < 0 || row >= rows || col < 0 || col >= cols) return null;
  return { row, col };
}