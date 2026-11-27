// src/index.js
import 'dotenv/config';
import { createVkBot } from './bots/vkBot.js';

const token = process.env.VK_BOT_TOKEN;
if (!token) {
  console.error('Ошибка: VK_BOT_TOKEN не задан в .env');
  process.exit(1);
}

const bot = createVkBot(token);
bot.updates.start().then(() => console.log('VK бот запущен'));

process.once('SIGINT', () => bot.updates.stop('SIGINT'));
process.once('SIGTERM', () => bot.updates.stop('SIGTERM'));