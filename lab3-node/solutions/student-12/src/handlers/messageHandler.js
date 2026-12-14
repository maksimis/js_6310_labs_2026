import { findDestinations, findTripById, formatTrip, parseDateRange, searchTrips } from '../services/travelService.js';

const helpText = `Команды TravelPlanner:
/search_trip — подобрать тур по бюджету, направлению и датам
/book — забронировать тур по ID из поиска или рекомендации
/my_bookings — список активных и завершённых поездок
/complete_booking — отметить поездку завершённой (понадобится ID бронирования из /my_bookings)
/reminders — напоминания о ближайших поездках
/destinations — рекомендации по сезону и интересам
/cancel — отменить текущий диалог`;

const validSeasons = new Set(['spring', 'summer', 'autumn', 'winter']);

function parseBudget(text) {
  const value = Number(text.replace(/[\s,]/g, ''));
  return Number.isSafeInteger(value) && value > 0 && value <= 5_000_000 ? value : null;
}

function formatBooking(booking) {
  const status = booking.completed ? 'Завершено' : 'Активно';
  return `${booking.id} — ${booking.destination}, ${booking.country}; ${status}; даты ${booking.start}—${booking.end}; ${booking.price.toLocaleString('en-US')} RUB`;
}

function getUserId(value) {
  if (typeof value === 'string' || typeof value === 'number') {
    const userId = String(value).trim();
    return userId ? userId : null;
  }
  return null;
}

function createBooking(trip, dateRange, bookingCount) {
  return {
    id: `BK-${Date.now()}-${bookingCount + 1}`,
    tripId: trip.id,
    destination: trip.destination,
    country: trip.country,
    price: trip.price,
    start: dateRange.start,
    end: dateRange.end,
    completed: false,
  };
}

export function createMessageHandler() {
  const sessions = new Map();
  const bookings = new Map();

  return async function handleMessage(text, userId, reply) {
    const key = getUserId(userId);
    if (!key || typeof reply !== 'function') return;
    const message = typeof text === 'string' ? text.trim() : '';
    if (!message) {
      await reply('Отправьте текстовую команду. Список команд: /help');
      return;
    }

    const session = sessions.get(key);
    if (message.toLowerCase() === '/cancel') {
      sessions.delete(key);
      await reply('Текущий диалог отменён. Чтобы посмотреть команды, отправьте /help.');
      return;
    }

    if (session?.flow === 'book-dates' && !message.startsWith('/')) {
      const dateRange = parseDateRange(message);
      if (!dateRange) {
        await reply('Не распознал даты. Нужен формат YYYY-MM-DD to YYYY-MM-DD, дата окончания должна быть позже начала.');
        return;
      }
      const userBookings = bookings.get(key) || [];
      const booking = createBooking(session.trip, dateRange, userBookings.length);
      userBookings.push(booking);
      bookings.set(key, userBookings);
      sessions.delete(key);
      await reply(`Демо-бронирование создано:\n${formatBooking(booking)}\n\nЭто учебный пример: реальная оплата и оформление билетов не выполняются.`);
      return;
    }

    if (session?.flow === 'search' && !message.startsWith('/')) {
      if (session.step === 'budget') {
        const budget = parseBudget(message);
        if (!budget) {
          await reply('Введите бюджет целым числом в рублях, например 100000.');
          return;
        }
        session.budget = budget;
        session.step = 'destination';
        await reply('Куда хотите поехать? Введите город или страну на английском, например Rome или Italy.');
        return;
      }

      if (session.step === 'destination') {
        if (message.length < 2 || message.length > 60) {
          await reply('Направление должно содержать от 2 до 60 символов.');
          return;
        }
        session.destination = message;
        session.step = 'dates';
        await reply('Введите даты в формате YYYY-MM-DD to YYYY-MM-DD, например 2027-05-10 to 2027-05-17.');
        return;
      }

      if (session.step === 'dates') {
        const dateRange = parseDateRange(message);
        if (!dateRange) {
          await reply('Не распознал даты. Нужен формат YYYY-MM-DD to YYYY-MM-DD, дата окончания должна быть позже начала.');
          return;
        }

        const foundTrips = searchTrips(session.budget, session.destination);
        sessions.set(key, {
          flow: 'results',
          trips: foundTrips,
          dateRange,
        });
        if (foundTrips.length === 0) {
          await reply('Подходящих демонстрационных туров не найдено. Попробуйте увеличить бюджет или изменить направление.');
          return;
        }
        await reply(`Найдены варианты на ${dateRange.start}—${dateRange.end}:\n\n${foundTrips.map(formatTrip).join('\n\n')}\n\nДля бронирования отправьте /book ID тура.`);
        return;
      }
    }

    if (session?.flow === 'destinations' && !message.startsWith('/')) {
      if (session.step === 'season') {
        const season = message.toLowerCase();
        if (!validSeasons.has(season)) {
          await reply('Выберите сезон: spring, summer, autumn или winter.');
          return;
        }
        session.season = season;
        session.step = 'interests';
        await reply('Какие интересы учитывать? Введите через запятую: beach, history, food, nature, culture, city.');
        return;
      }

      if (session.step === 'interests') {
        const interests = message.toLowerCase().split(',').map((item) => item.trim()).filter(Boolean);
        if (interests.length > 8 || interests.some((interest) => interest.length > 30)) {
          await reply('Укажите не более 8 интересов, каждый до 30 символов.');
          return;
        }
        sessions.delete(key);
        const suggestions = findDestinations(session.season, interests);
        if (suggestions.length === 0) {
          await reply('Совпадений нет. Попробуйте другой сезон или интерес.');
          return;
        }
        const result = suggestions.map((item) => `${item.place}, ${item.country}\nID тура: ${item.tripId} (для бронирования: /book ${item.tripId})\nВиза: ${item.visa}\nМаршрут: ${item.route}`).join('\n\n');
        await reply(`Рекомендации на сезон ${session.season}:\n\n${result}`);
        return;
      }
    }

    if (message === '/start' || message === '/help') {
      await reply(`Добро пожаловать в TravelPlanner! Подберу поездку, расскажу о направлениях и помогу вести список бронирований.\n\n${helpText}`);
      return;
    }

    if (message === '/search_trip') {
      sessions.set(key, { flow: 'search', step: 'budget' });
      await reply('Укажите максимальный бюджет на поездку в рублях.');
      return;
    }

    if (message === '/destinations') {
      sessions.set(key, { flow: 'destinations', step: 'season' });
      await reply('Для какого сезона искать направления? Введите spring, summer, autumn или winter.');
      return;
    }

    if (message === '/my_bookings') {
      const userBookings = bookings.get(key) || [];
      if (userBookings.length === 0) {
        await reply('Бронирований пока нет. Найдите поездку командой /search_trip.');
        return;
      }
      const active = userBookings.filter((booking) => !booking.completed);
      const completed = userBookings.filter((booking) => booking.completed);
      await reply(`Активные бронирования:\n${active.length ? active.map(formatBooking).join('\n') : 'нет'}\n\nЗавершённые бронирования:\n${completed.length ? completed.map(formatBooking).join('\n') : 'нет'}\n\nИспользуйте /complete_booking ID, чтобы отметить поездку завершённой.`);
      return;
    }

    if (message === '/reminders') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const upcoming = (bookings.get(key) || []).filter((booking) => {
        if (booking.completed) return false;
        const start = new Date(`${booking.start}T00:00:00`);
        const days = (start - today) / 86_400_000;
        return days >= 0 && days <= 30;
      });
      await reply(upcoming.length
        ? `Предстоящие поездки в ближайшие 30 дней:\n${upcoming.map(formatBooking).join('\n')}`
        : 'Ближайших поездок в следующие 30 дней нет.');
      return;
    }

    const bookCommand = /^\/book(?:@\w+)?(?:\s+(.*))?$/i.exec(message);
    if (bookCommand) {
      const tripId = bookCommand[1]?.trim().toUpperCase();
      if (!tripId) {
        await reply('Укажите ID тура из результатов поиска или рекомендаций: /book TR-ITA-01.');
        return;
      }
      const resultSession = session?.flow === 'results' ? session : null;
      const trip = resultSession?.trips.find((item) => item.id === tripId) || findTripById(tripId);
      if (!trip) {
        await reply('Тур с таким ID не найден. Выберите ID из результатов поиска или рекомендаций /destinations.');
        return;
      }
      const userBookings = bookings.get(key) || [];
      if (userBookings.some((booking) => booking.tripId === trip.id && !booking.completed)) {
        await reply('Этот тур уже есть среди ваших активных бронирований.');
        return;
      }
      if (!resultSession) {
        sessions.set(key, { flow: 'book-dates', trip });
        await reply(`Вы выбрали ${trip.destination}, ${trip.country} (${trip.id}). Введите даты поездки в формате YYYY-MM-DD to YYYY-MM-DD.`);
        return;
      }
      const booking = createBooking(trip, resultSession.dateRange, userBookings.length);
      userBookings.push(booking);
      bookings.set(key, userBookings);
      await reply(`Демо-бронирование создано:\n${formatBooking(booking)}\n\nЭто учебный пример: реальная оплата и оформление билетов не выполняются.`);
      return;
    }

    const completeCommand = /^\/complete_booking(?:@\w+)?(?:\s+(.*))?$/i.exec(message);
    if (completeCommand) {
      const bookingId = completeCommand[1]?.trim();
      if (!bookingId) {
        await reply('Укажите ID бронирования из списка /my_bookings: /complete_booking BK-...');
        return;
      }
      const booking = (bookings.get(key) || []).find((item) => item.id === bookingId);
      if (!booking) {
        await reply('Бронирование с таким ID не найдено. Посмотрите список через /my_bookings.');
        return;
      }
      booking.completed = true;
      await reply(`Бронирование ${booking.id} отмечено как завершённое.`);
      return;
    }

    await reply(`Неизвестная команда или ответ. Отправьте /help, чтобы увидеть команды${session ? ', либо /cancel для отмены текущего диалога' : ''}.`);
  };
}

const handleMessage = createMessageHandler();

export default handleMessage;
