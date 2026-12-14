import { beforeEach, describe, expect, jest, test } from '@jest/globals';

const instances = [];
let messageHandler;

jest.unstable_mockModule('node-telegram-bot-api', () => ({
  default: jest.fn().mockImplementation(() => {
    const bot = {
      on: jest.fn((event, callback) => {
        if (event === 'message') messageHandler = callback;
      }),
      sendMessage: jest.fn().mockResolvedValue(),
    };
    instances.push(bot);
    return bot;
  }),
}));

jest.unstable_mockModule('dotenv', () => ({
  default: { config: jest.fn() },
}));

const { default: runTelegramBot } = await import('../src/bots/telegramBot.js');
const { default: TelegramBot } = await import('node-telegram-bot-api');

describe('Telegram adapter', () => {
  beforeEach(() => {
    instances.length = 0;
    messageHandler = undefined;
    delete process.env.TELEGRAM_BOT_TOKEN;
    TelegramBot.mockClear();
  });

  test('does not start without a token', () => {
    expect(runTelegramBot()).toBeNull();
    expect(TelegramBot).not.toHaveBeenCalled();
  });

  test('starts polling and handles user messages', async () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token';
    const bot = runTelegramBot();
    expect(bot).toBe(instances[0]);
    expect(TelegramBot).toHaveBeenCalledWith('test-token', { polling: true });
    expect(bot.on).toHaveBeenCalledWith('message', expect.any(Function));
    await messageHandler({ chat: { id: 11 }, from: { id: 7 }, text: '/start' });
    expect(bot.sendMessage).toHaveBeenCalledWith(11, expect.stringContaining('TravelPlanner'));
  });
});
