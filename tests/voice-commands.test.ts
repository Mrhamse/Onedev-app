// Tester for tolking av talekommandoer (backlog #61330).
// Kjør: node --test tests/   (krever Node 22.18 eller nyere, som kjører TypeScript direkte)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchCommand, nextJobAfter, normalize } from '../src/voice/commands.ts';

test('vanlige norske kommandoer', () => {
  assert.equal(matchCommand('Ferdig', 'no'), 'done');
  assert.equal(matchCommand('marker som fullført', 'no'), 'done');
  assert.equal(matchCommand('Ring kunden.', 'no'), 'call');
  assert.equal(matchCommand('neste oppdrag', 'no'), 'nextJob');
  assert.equal(matchCommand('neste adresse', 'no'), 'navigateNext');
  assert.equal(matchCommand('naviger', 'no'), 'navigate');
  assert.equal(matchCommand('les opp oppdraget', 'no'), 'readJob');
  assert.equal(matchCommand('ta et bilde', 'no'), 'photo');
  assert.equal(matchCommand('avbryt', 'no'), 'cancel');
  assert.equal(matchCommand('angre', 'no'), 'cancel');
});

test('nekting utløser ingenting (feilen som markerte jobben som fullført)', () => {
  assert.equal(matchCommand('ikke ferdig ennå', 'no'), 'none');
  assert.equal(matchCommand('jeg er ikke ferdig', 'no'), 'none');
  assert.equal(matchCommand('ikke ring kunden', 'no'), 'none');
  assert.equal(matchCommand('not done yet', 'en'), 'none');
  assert.equal(matchCommand("don't call", 'en'), 'none');
});

test('avbryt virker også sammen med nekting', () => {
  assert.equal(matchCommand('nei, avbryt', 'no'), 'cancel');
  assert.equal(matchCommand('ikke lagre, avbryt', 'no'), 'cancel');
  assert.equal(matchCommand('nei, ikke ferdig', 'no'), 'none');
});

test('bare «marker» er ikke lenger nok', () => {
  assert.equal(matchCommand('marker', 'no'), 'none');
});

test('lang diktering er ikke en kommando', () => {
  assert.equal(matchCommand('Befaringen er ferdig, kunden vil ha nye fliser og vi må bestille dem', 'no'), 'none');
  assert.equal(matchCommand('', 'no'), 'none');
});

test('hele ord, ikke deler av ord', () => {
  assert.equal(matchCommand('ringer tilbake i morgen', 'no'), 'none'); // «ring» inni «ringer»
  assert.equal(matchCommand('incomplete', 'en'), 'none');
});

test('«neste adresse» går foran «naviger», «neste oppdrag» foran «ferdig»', () => {
  assert.equal(matchCommand('ferdig, neste oppdrag', 'no'), 'nextJob');
});

test('engelsk og andre språk', () => {
  assert.equal(matchCommand('Mark as done', 'en'), 'done');
  assert.equal(matchCommand('next address', 'en'), 'navigateNext');
  assert.equal(matchCommand('Zadzwoń do klienta', 'pl'), 'call');
  assert.equal(matchCommand('nie gotowe', 'pl'), 'none');
  assert.equal(matchCommand('anulează', 'ro'), 'cancel');
});

test('aksenter og varianter av samme bokstav tolkes likt', () => {
  assert.equal(normalize('Sună!'), normalize('suna'));
  assert.equal(matchCommand('marchează ca terminat', 'ro'), 'done');
  // ș (komma under) og ş (cedille) er ulike tegn, men talegjenkjenningen bruker begge
  assert.equal(matchCommand('opreşte', 'ro'), 'cancel');
  assert.equal(matchCommand('oprește', 'ro'), 'cancel');
});

test('neste oppdrag følger dagsplanen og hopper over fullførte', () => {
  const jobs = [{ id: 'bath' }, { id: 'kitchen' }, { id: 'door' }, { id: 'heat' }];
  const done = new Set(['bath']);
  const isDone = (id: string) => done.has(id);
  assert.equal(nextJobAfter(jobs, 'kitchen', isDone)?.id, 'door');
  done.add('door');
  assert.equal(nextJobAfter(jobs, 'kitchen', isDone)?.id, 'heat');
  // Fra siste oppdrag: gå rundt til det første som ikke er gjort
  assert.equal(nextJobAfter(jobs, 'heat', isDone)?.id, 'kitchen');
  done.add('kitchen');
  done.add('heat');
  assert.equal(nextJobAfter(jobs, 'heat', isDone), undefined);
});
