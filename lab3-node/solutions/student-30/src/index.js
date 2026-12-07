import 'dotenv/config';
import { createVkBot } from './bots/vkBot.js';

const token = process.env.VK_BOT_TOKEN;
if (!token) {
  console.error('Ошибка: VK_BOT_TOKEN не задан в .env или в переменных окружения');
  process.exit(1);
}

const bot = createVkBot(token);

bot.updates
    .start()
    .then(() => {
      console.log('VK бот запущен');
    })
    .catch((error) => {
      console.error('Ошибка при запуске VK бота:', error.message);
      process.exit(1);
    });

process.once('SIGINT', () => bot.updates.stop('SIGINT'));
process.once('SIGTERM', () => bot.updates.stop('SIGTERM'));