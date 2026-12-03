import { VK } from 'vk-io';
import { handleMessage } from '../handlers/messageHandler.js';

export function createVkBot(token) {
  const vk = new VK({ token });

  vk.updates.on('message_new', async (context) => {
    if (context.isOutbox) return;

    const userId = context.senderId;
    const text = context.text || '';

    try {
      // handleMessage возвращает строку (ответ)
      const response = handleMessage(userId, text);
      
      // Отправляем ответ обратно
      await context.send(response);
    } catch (e) {
      console.error(e);
      await context.send('Произошла ошибка при обработке команды.');
    }
  });

  return vk;
}