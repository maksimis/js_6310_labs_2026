import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import handleMessage from '../handlers/messageHandler.js';

const runTelegramBot = () => {
  dotenv.config();
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.log('TELEGRAM_BOT_TOKEN не задан — Telegram-бот не запущен');
    return null;
  }

  const bot = new TelegramBot(token, { polling: true });
  bot.on('polling_error', (error) => console.error('Ошибка опроса Telegram:', error.message));
  bot.on('message', async (message) => {
    try {
      await handleMessage(message.text, message.from?.id, (text) => bot.sendMessage(message.chat.id, text));
    } catch (error) {
      console.error('Ошибка обработки сообщения Telegram:', error.message);
      await bot.sendMessage(message.chat.id, 'Не удалось обработать запрос. Попробуйте ещё раз.');
    }
  });

  console.log('TravelPlanner Telegram-бот запущен');
  return bot;
};

export default runTelegramBot;
