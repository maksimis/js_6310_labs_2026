
import { handleMessage, resetState } from '../src/handlers/messageHandler.js';

describe('Message Handler FSM', () => {
  beforeEach(() => {
    resetState();
  });

  test('Запуск игры и выбор сложности', () => {
    const res1 = handleMessage('user1', '/new_game');
    expect(res1).toContain('Выберите сложность');
    const res2 = handleMessage('user1', '1');
    expect(res2).toContain('Игра началась');
  });

  test('Изоляция пользователей', () => {
    handleMessage('userA', '/new_game');
    handleMessage('userA', '1'); 
    const resB = handleMessage('userB', '/open a1');
    expect(resB).toContain('Привет!'); 
  });

  test('Валидация и ошибки', () => {
    handleMessage('user1', '/new_game');
    handleMessage('user1', '1'); 
    expect(handleMessage('user1', '/open')).toContain('Укажите координату');
    expect(handleMessage('user1', '/open bad')).toContain('Неверная координата');
    expect(handleMessage('user1', '/unknown')).toContain('Неизвестная команда');
  });

  test('Флаг и открытие', () => {
    handleMessage('user3', '/new_game');
    handleMessage('user3', '1');
    expect(handleMessage('user3', '/flag a1')).toContain('Флагов:');
    expect(handleMessage('user3', '/open b2')).toBeDefined();
  });

  test('Проигрыш при попадании на мину', () => {
    handleMessage('user4', '/new_game');
    handleMessage('user4', '1');
    let isDead = false;
    for (let i = 0; i < 81; i++) {
      const col = String.fromCharCode(97 + (i % 9));
      const row = Math.floor(i / 9) + 1;
      const res = handleMessage('user4', `/open ${col}${row}`);
      if (res.includes(' Вы наступили на мину!')) {
        isDead = true;
        break;
      }
    }
    expect(isDead).toBe(true);
  });
});