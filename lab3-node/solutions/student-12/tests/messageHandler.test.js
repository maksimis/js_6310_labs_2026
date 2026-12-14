import { describe, test, expect, jest } from '@jest/globals';
import { createMessageHandler } from '../src/handlers/messageHandler.js';

const send = async (handler, message, userId = 'user-1') => {
  const replies = [];
  await handler(message, userId, async (text) => replies.push(text));
  return replies[0];
};

describe('TravelPlanner conversation handler', () => {
  test('shows welcome and help, and handles unknown or invalid input', async () => {
    const handler = createMessageHandler();
    expect(await send(handler, '/start')).toContain('TravelPlanner');
    expect(await send(handler, '/help')).toContain('/search_trip');
    expect(await send(handler, 'hello')).toContain('Неизвестная команда');
    expect(await send(handler, '/book')).toContain('Укажите ID тура');
    expect(await send(handler, '/complete_booking')).toContain('Укажите ID бронирования');
    expect(await send(handler, undefined)).toContain('Отправьте текстовую команду');
    await expect(handler('/help', null, jest.fn())).resolves.toBeUndefined();
    await expect(handler('/help', 'user-1', null)).resolves.toBeUndefined();
  });

  test('searches and books a trip, lists it, and marks it completed', async () => {
    const handler = createMessageHandler();
    await send(handler, '/search_trip');
    expect(await send(handler, 'not a budget')).toContain('целым числом');
    await send(handler, '100000');
    await send(handler, 'Italy');
    expect(await send(handler, '2027-05-10 to 2027-05-17')).toContain('TR-ITA-01');
    const booked = await send(handler, '/book TR-ITA-01');
    expect(booked).toContain('Демо-бронирование создано');
    const bookingId = /BK-\d+-\d+/.exec(booked)[0];
    expect(await send(handler, '/book TR-ITA-01')).toContain('уже есть');
    expect(await send(handler, '/my_bookings')).toContain('Активные бронирования');
    expect(await send(handler, `/complete_booking ${bookingId}`)).toContain('отмечено как завершённое');
    expect(await send(handler, '/my_bookings')).toContain('Завершённые бронирования');
    expect(await send(handler, '/complete_booking invalid')).toContain('не найдено');
  });

  test('keeps state and booking data independent between users', async () => {
    const handler = createMessageHandler();
    await send(handler, '/search_trip', 'alice');
    await send(handler, '/search_trip', 'bob');
    expect(await send(handler, '72000', 'alice')).toContain('Куда хотите');
    expect(await send(handler, 'Antalya', 'bob')).toContain('целым числом');
    await send(handler, '100000', 'bob');
    await send(handler, 'Turkey', 'bob');
    await send(handler, '2027-07-01 to 2027-07-08', 'bob');
    expect(await send(handler, '/book TR-TUR-01', 'bob')).toContain('создано');
    expect(await send(handler, '/my_bookings', 'alice')).toContain('Бронирований пока нет');
  });

  test('validates search input, supports cancellation, and reports empty results', async () => {
    const handler = createMessageHandler();
    await send(handler, '/search_trip');
    expect(await send(handler, '0')).toContain('целым числом');
    await send(handler, '50000');
    expect(await send(handler, 'x')).toContain('от 2 до 60');
    await send(handler, 'Atlantis');
    expect(await send(handler, '2027-02-30 to 2027-03-01')).toContain('Не распознал даты');
    expect(await send(handler, '2027-04-02 to 2027-04-01')).toContain('Не распознал даты');
    expect(await send(handler, '2027-04-01 to 2027-04-02')).toContain('не найдено');
    expect(await send(handler, '/book TR-XXX-99')).toContain('Тур с таким ID не найден');
    await send(handler, '/search_trip');
    expect(await send(handler, '/cancel')).toContain('отменён');
    expect(await send(handler, '100000')).toContain('Неизвестная команда');
    expect(await send(handler, '/my_bookings')).toContain('Бронирований пока нет');
    expect(await send(handler, '/reminders')).toContain('нет');
  });

  test('recommends destinations by season and interest and validates selections', async () => {
    const handler = createMessageHandler();
    await send(handler, '/destinations');
    expect(await send(handler, 'monsoon')).toContain('Выберите сезон');
    await send(handler, 'spring');
    const recommendations = await send(handler, 'beach, history');
    expect(recommendations).toContain('Рекомендации');
    expect(recommendations).toContain('ID тура: TR-TUR-01');
    expect(await send(handler, 'spring')).toContain('Неизвестная команда');

    await send(handler, '/destinations');
    await send(handler, 'winter');
    expect(await send(handler, 'unusual-interest')).toContain('Совпадений нет');

    await send(handler, '/destinations');
    await send(handler, 'summer');
    expect(await send(handler, 'a, b, c, d, e, f, g, h, i')).toContain('не более 8');
    expect(await send(handler, 'nature')).toContain('Antalya');
  });

  test('books a tour directly from a destination recommendation after collecting dates', async () => {
    const handler = createMessageHandler();
    await send(handler, '/destinations');
    await send(handler, 'summer');
    const recommendations = await send(handler, 'beach');
    expect(recommendations).toContain('/book TR-TUR-01');
    expect(await send(handler, '/book TR-TUR-01')).toContain('Введите даты поездки');
    expect(await send(handler, 'not a date')).toContain('Не распознал даты');
    expect(await send(handler, '2027-07-01 to 2027-07-08')).toContain('Демо-бронирование создано');
    expect(await send(handler, '/my_bookings')).toContain('Antalya, Turkey');
  });

  test('reports upcoming bookings when their dates are within 30 days', async () => {
    const handler = createMessageHandler();
    const upcoming = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
    const end = new Date(Date.now() + 17 * 86_400_000).toISOString().slice(0, 10);
    await send(handler, '/search_trip');
    await send(handler, '200000');
    await send(handler, 'Tokyo');
    await send(handler, `${upcoming} to ${end}`);
    await send(handler, '/book TR-JPN-01');
    expect(await send(handler, '/reminders')).toContain('ближайшие 30 дней');
  });
});
