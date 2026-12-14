import { describe, test, expect } from '@jest/globals';
import { findDestinations, findTripById, formatTrip, parseDateRange, searchTrips } from '../src/services/travelService.js';

describe('Travel data helpers', () => {
  test('parses valid date ranges and rejects malformed or reversed dates', () => {
    expect(parseDateRange('2027-05-10 to 2027-05-17')).toEqual({ start: '2027-05-10', end: '2027-05-17' });
    expect(parseDateRange('2027-05-10 — 2027-05-17')).not.toBeNull();
    expect(parseDateRange('2027-02-29 to 2027-03-01')).toBeNull();
    expect(parseDateRange('2027-05-18 to 2027-05-17')).toBeNull();
    expect(parseDateRange('next week')).toBeNull();
  });

  test('filters package offers by destination and budget and formats an offer', () => {
    const offers = searchTrips(100000, 'italy');
    expect(offers).toHaveLength(1);
    expect(searchTrips(50000, 'Italy')).toHaveLength(0);
    expect(searchTrips(200000, 'not a destination')).toHaveLength(0);
    expect(findTripById('TR-TUR-01').destination).toBe('Antalya');
    expect(findTripById('unknown')).toBeNull();
    expect(formatTrip(offers[0])).toContain('Rome, Italy');
    expect(formatTrip(offers[0])).toContain('Перелёт');
  });

  test('filters recommendations by season and optional interests', () => {
    expect(findDestinations('summer', ['beach']).map((item) => item.place)).toContain('Antalya');
    expect(findDestinations('winter', []).map((item) => item.place)).toEqual(['Phuket', 'Kazan']);
    expect(findDestinations('winter', ['city']).map((item) => item.place)).toEqual([]);
  });
});
