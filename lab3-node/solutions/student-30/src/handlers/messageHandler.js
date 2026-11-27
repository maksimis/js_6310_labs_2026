import { createBoard, revealCell, toggleFlag, countFlags, checkWin, DIFFICULTIES } from '../utils/math.js';
import { renderBoard, parseCoord } from '../utils/index.js';

// Хранилище сессий пользователей
const states = new Map();

export function handleMessage(userId, text) {
  const input = text.trim();
  
  if (!states.has(userId)) {
    states.set(userId, { board: null, fsmState: 'IDLE' });
  }
  const userState = states.get(userId);

  if (input === '/new_game') {
    userState.fsmState = 'CHOOSING_DIFFICULTY';
    return 'Выберите сложность:\n1. 9x9 \n2. 16x16 \nНапишите 1 или 2.';
  }

  if (userState.fsmState === 'CHOOSING_DIFFICULTY') {
    let diffKey = null;
    if (input === '1') diffKey = 'small';
    if (input === '2') diffKey = 'large';

    if (diffKey) {
      const config = DIFFICULTIES[diffKey];
      userState.board = createBoard(config.rows, config.cols, config.mines);
      userState.fsmState = 'PLAYING';
      return `Игра началась!\n\n${renderBoard(userState.board)}`;
    }
    return 'Пожалуйста, введите 1 или 2 для выбора сложности.';
  }

  if (userState.fsmState === 'PLAYING') {
    if (!userState.board) {
      userState.fsmState = 'IDLE';
      return 'Игра не найдена. Начните заново: /new_game';
    }

    const parts = input.split(' ');
    const command = parts[0];
    const arg = parts[1];

    if (command === '/open') {
      if (!arg) return 'Укажите координату, например: /open b2';
      const coord = parseCoord(arg, userState.board.rows, userState.board.cols);
      if (!coord) return 'Неверная координата. Пример: b2';

      const { hitMine } = revealCell(userState.board, coord.row, coord.col);
      
      if (hitMine) {
        userState.board.cells.forEach(c => { if (c.mine) c.revealed = true; });
        const elapsed = Math.floor((Date.now() - userState.board.startedAt) / 1000);
        const boardStr = renderBoard(userState.board);
        userState.fsmState = 'IDLE';
        userState.board = null;
        return ` Вы наступили на мину! Время: ${elapsed} сек.\n\n${boardStr}`;
      }

      if (checkWin(userState.board)) {
        const elapsed = Math.floor((Date.now() - userState.board.startedAt) / 1000);
        userState.fsmState = 'IDLE';
        userState.board = null;
        return ` Победа! Время: ${elapsed} сек.`;
      }

      return renderBoard(userState.board);
    }

    if (command === '/flag') {
      if (!arg) return 'Укажите координату, например: /flag b2';
      const coord = parseCoord(arg, userState.board.rows, userState.board.cols);
      if (!coord) return 'Неверная координата. Пример: b2';

      toggleFlag(userState.board, coord.row, coord.col);
      const flags = countFlags(userState.board);
      const minesLeft = userState.board.mineCount - flags;
      
      return `Флагов: ${flags}. Осталось найти мин: ${minesLeft}\n\n${renderBoard(userState.board)}`;
    }

    return 'Неизвестная команда. Используйте /open <координата>, /flag <координата> или /new_game.';
  }

  return 'Привет! Введите /new_game для начала игры.';
}


export function resetState() {
  states.clear();
}