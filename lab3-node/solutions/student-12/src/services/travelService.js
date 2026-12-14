const trips = [
  {
    id: 'TR-ITA-01',
    destination: 'Rome',
    country: 'Italy',
    price: 95000,
    flight: 'Round-trip flight, 1 stop, 4 h 30 min',
    stay: 'Hotel Centro, 4 nights, breakfast included',
    route: 'Colosseum, Roman Forum, Trevi Fountain',
  },
  {
    id: 'TR-TUR-01',
    destination: 'Antalya',
    country: 'Turkey',
    price: 72000,
    flight: 'Direct round-trip flight, 3 h 45 min',
    stay: 'Seaside hotel, 7 nights, all inclusive',
    route: 'Old Town, Düden Waterfalls, boat trip',
  },
  {
    id: 'TR-JPN-01',
    destination: 'Tokyo',
    country: 'Japan',
    price: 185000,
    flight: 'Round-trip flight, 1 stop, 10 h 20 min',
    stay: 'City hotel, 6 nights, breakfast included',
    route: 'Asakusa, Shibuya, teamLab Planets',
  },
  {
    id: 'TR-THA-01',
    destination: 'Phuket',
    country: 'Thailand',
    price: 138000,
    flight: 'Round-trip flight, 1 stop, 9 h 10 min',
    stay: 'Beach hotel, 8 nights, breakfast included',
    route: 'Old Phuket Town, Phi Phi Islands, Big Buddha',
  },
  {
    id: 'TR-RUS-01',
    destination: 'Kazan',
    country: 'Russia',
    price: 38000,
    flight: 'Direct round-trip flight, 1 h 30 min',
    stay: 'City hotel, 3 nights, breakfast included',
    route: 'Kazan Kremlin, Bauman Street, Old Tatar Quarter',
  },
];

const destinations = [
  {
    country: 'Italy',
    place: 'Rome',
    tripId: 'TR-ITA-01',
    seasons: ['spring', 'autumn'],
    interests: ['history', 'food', 'culture'],
    visa: 'Schengen visa is generally required; check current consular rules before travel.',
    route: 'Day 1: Colosseum and Roman Forum. Day 2: Vatican Museums. Day 3: Pantheon and Trastevere.',
  },
  {
    country: 'Turkey',
    place: 'Antalya',
    tripId: 'TR-TUR-01',
    seasons: ['spring', 'summer', 'autumn'],
    interests: ['beach', 'history', 'nature'],
    visa: 'Entry rules depend on nationality and trip length; verify with official sources.',
    route: 'Day 1: Kaleiçi. Day 2: Düden Waterfalls. Day 3: boat trip and Konyaaltı beach.',
  },
  {
    country: 'Japan',
    place: 'Tokyo',
    tripId: 'TR-JPN-01',
    seasons: ['spring', 'autumn'],
    interests: ['culture', 'food', 'city'],
    visa: 'Visa requirements depend on nationality; check the Japanese embassy guidance.',
    route: 'Day 1: Asakusa. Day 2: Meiji Shrine and Harajuku. Day 3: Shibuya and Shinjuku.',
  },
  {
    country: 'Thailand',
    place: 'Phuket',
    tripId: 'TR-THA-01',
    seasons: ['winter', 'spring'],
    interests: ['beach', 'nature', 'food'],
    visa: 'Entry rules and permitted stay depend on nationality; verify before booking.',
    route: 'Day 1: Phuket Old Town. Day 2: island excursion. Day 3: beaches and Big Buddha.',
  },
  {
    country: 'Russia',
    place: 'Kazan',
    tripId: 'TR-RUS-01',
    seasons: ['spring', 'summer', 'autumn', 'winter'],
    interests: ['history', 'food', 'culture'],
    visa: 'Domestic travel for Russian citizens; other travelers should check their entry requirements.',
    route: 'Day 1: Kazan Kremlin. Day 2: Old Tatar Quarter. Day 3: museums and local cuisine.',
  },
];

export function parseDateRange(text) {
  const match = /^(\d{4}-\d{2}-\d{2})\s*(?:—|–|to)\s*(\d{4}-\d{2}-\d{2})$/i.exec(text.trim());
  if (!match) return null;

  const dates = match.slice(1).map((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
  });
  if (dates.includes(null) || dates[0] >= dates[1]) return null;

  return { start: match[1], end: match[2] };
}

export function searchTrips(budget, destination) {
  const query = destination.trim().toLocaleLowerCase();
  return trips.filter((trip) => trip.price <= budget
    && `${trip.destination} ${trip.country}`.toLocaleLowerCase().includes(query));
}

export function findTripById(tripId) {
  return trips.find((trip) => trip.id === tripId) || null;
}

export function findDestinations(season, interests) {
  const wanted = interests.map((interest) => interest.toLocaleLowerCase());
  return destinations.filter((destination) => destination.seasons.includes(season)
    && (wanted.length === 0 || destination.interests.some((interest) => wanted.includes(interest))));
}

export function formatTrip(trip) {
  return `${trip.id} — ${trip.destination}, ${trip.country}\nЦена: ${trip.price.toLocaleString('en-US')} RUB\nПерелёт: ${trip.flight}\nПроживание: ${trip.stay}\nМаршрут: ${trip.route}`;
}
