import { createVkBot } from '../src/bots/vkBot.js';

describe('VK Bot', () => {
  test('createVkBot создает объект', () => {
    const bot = createVkBot('mock-token');
    expect(bot).toBeDefined();
    expect(bot.updates).toBeDefined();
  });
});