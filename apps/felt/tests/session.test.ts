// Tester for automatisk utlogging ved inaktivitet (backlog #64282).
// Regelen ligger i src/state/session.ts. Kjør: npm test (i roten) eller node --test tests/ (i apps/felt).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDLE_LIMIT_MS, isSessionExpired } from '../src/state/session.ts';

// Et fast tidspunkt, så testene ikke avhenger av klokka.
const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const MIN = 60 * 1000;

test('grensen er 15 minutter', () => {
  assert.equal(IDLE_LIMIT_MS, 15 * MIN);
});

test('fortsatt innlogget før 15 minutter', () => {
  assert.equal(isSessionExpired(NOW, NOW), false);
  assert.equal(isSessionExpired(NOW - 14 * MIN, NOW), false);
  assert.equal(isSessionExpired(NOW - 15 * MIN, NOW), false); // akkurat 15 min er fortsatt OK
});

test('logget ut etter mer enn 15 minutter', () => {
  assert.equal(isSessionExpired(NOW - 15 * MIN - 1, NOW), true);
  assert.equal(isSessionExpired(NOW - 16 * MIN, NOW), true);
  assert.equal(isSessionExpired(NOW - 24 * 60 * MIN, NOW), true);
});

test('manglende eller ugyldig lastActive gir utlogging (stopper loggedIn: true satt i DevTools)', () => {
  assert.equal(isSessionExpired(null, NOW), true);
  assert.equal(isSessionExpired(undefined, NOW), true);
  assert.equal(isSessionExpired(Number.NaN, NOW), true);
  assert.equal(isSessionExpired(Number.POSITIVE_INFINITY, NOW), true);
  // Verdi av feil type fra localStorage (for eksempel en tekst satt for hånd)
  assert.equal(isSessionExpired('9999999999999' as unknown as number, NOW), true);
});

test('tidspunkt langt fram i tid gir utlogging, litt fram i tid tåles', () => {
  assert.equal(isSessionExpired(NOW + 30 * 1000, NOW), false); // liten klokkejustering
  assert.equal(isSessionExpired(NOW + 2 * MIN, NOW), true);
  assert.equal(isSessionExpired(NOW + 365 * 24 * 60 * MIN, NOW), true); // «evig» innlogging satt for hånd
});
