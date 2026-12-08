import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createJobsServer } from '../server/app.mjs';
import { demoJobs } from '../server/demoJobs.mjs';
import { createJobsApi } from '@onedev/shared/jobsApi';

async function startServer(filePath) {
  const server = createJobsServer({ filePath, allowedOrigins: ['http://localhost:5173'] });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    stop: () => new Promise(resolve => server.close(resolve)),
  };
}

test('oppdatering fra felt dukker opp på kontoret og overlever omstart', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'onedev-sync-'));
  const file = join(folder, 'jobs.json');
  let server;
  try {
    server = await startServer(file);
    const field = createJobsApi(server.url);
    const office = createJobsApi(server.url);
    const before = await office.list();
    assert.deepEqual(before.jobs.map(job => job.id), ['bath', 'kitchen', 'door', 'heat']);
    const saved = await field.update('kitchen', { status: 'completed', fieldNote: 'Befaring gjennomført.' });
    const onOffice = (await office.list()).jobs.find(job => job.id === 'kitchen');

    assert.deepEqual(onOffice, saved);
    assert.equal(onOffice.customer, 'Kari Hansen');
    assert.equal(onOffice.note, 'nKitchen');
    assert.equal(onOffice.followUp.action, 'Send pristilbud');
    assert.equal(onOffice.status, 'completed');
    assert.equal(onOffice.fieldNote, 'Befaring gjennomført.');
    assert.notEqual(onOffice.updatedAt, before.jobs[1].updatedAt);
    assert.deepEqual(await field.update('kitchen', { status: 'completed' }), saved);
    assert.deepEqual((await office.list()).jobs.find(job => job.id === 'bath'), before.jobs[0]);

    await assert.rejects(field.update('kitchen', { followUp: { action: 'Send tilbud', dueDate: '2026-02-30' } }), /gyldig dato/);
    await assert.rejects(field.update('kitchen', { status: 'ukjent' }), /Ukjent oppdragsstatus/);
    await assert.rejects(field.update('kitchen', { customer: 'Skal ikke oppdateres her' }), /Oppdater status/);
    await assert.rejects(field.update('missing', { status: 'completed' }), /Fant ikke oppdraget/);
    assert.deepEqual((await office.list()).jobs.find(job => job.id === 'kitchen'), saved);

    const preflight = await fetch(server.url + '/api/jobs/kitchen', {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'PATCH' },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), 'http://localhost:5173');
    await server.stop();
    server = await startServer(file);
    const reopened = createJobsApi(server.url);
    assert.deepEqual((await reopened.list()).jobs.find(job => job.id === 'kitchen'), saved);

    const cleared = await reopened.update('kitchen', { followUp: null });
    assert.equal(cleared.followUp, null);
    assert.equal(cleared.status, 'completed');
  } finally {
    await server?.stop();
    await rm(folder, { recursive: true, force: true });
  }
});

test('oppfølging kan håndteres og åpnes igjen når neste steg endres', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'onedev-attention-'));
  const file = join(folder, 'jobs.json');
  let server;
  try {
    server = await startServer(file);
    const field = createJobsApi(server.url);
    const office = createJobsApi(server.url);
    const saved = await field.update('kitchen', {
      status: 'completed',
      fieldNote: 'Befaring ferdig.',
      followUp: { action: 'Send tilbud' },
      regSeconds: 24,
      photos: 2,
    });
    assert.deepEqual(saved.followUp, { action: 'Send tilbud', dueDate: null });
    assert.equal(saved.regSeconds, 24);
    assert.equal(saved.photos, 2);

    const acknowledgement = { late: false, followUp: true, expectedUpdatedAt: saved.updatedAt };
    const handled = await office.update('kitchen', { acknowledge: acknowledgement });
    assert.deepEqual(handled.handled, { late: false, followUp: true });
    assert.equal(handled.updatedAt, saved.updatedAt);
    assert.deepEqual(await office.update('kitchen', { acknowledge: acknowledgement }), handled);

    await server.stop();
    server = await startServer(file);
    const reopened = createJobsApi(server.url);
    assert.deepEqual((await reopened.list()).jobs.find(job => job.id === 'kitchen'), handled);

    const next = await reopened.update('kitchen', { followUp: { action: 'Bestill deler' } });
    assert.equal(next.status, 'completed');
    assert.equal(next.handled.followUp, false);
    await assert.rejects(
      reopened.update('kitchen', { acknowledge: acknowledgement }),
      /oppdatert fra felt/,
    );
    await assert.rejects(reopened.update('kitchen', { regSeconds: -1 }), /heltall/);
    assert.deepEqual((await reopened.list()).jobs.find(job => job.id === 'kitchen'), next);
  } finally {
    await server?.stop();
    await rm(folder, { recursive: true, force: true });
  }
});

test('en eldre dagsplan blir bevart når kontoret tar i bruk flere arbeidsdager', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'onedev-schedule-'));
  const file = join(folder, 'jobs.json');
  const legacy = {
    date: '2027-01-01',
    jobs: demoJobs.map(job => job.id === 'kitchen' ? { ...job, fieldNote: 'Allerede lagret.' } : job),
  };
  let server;
  try {
    await writeFile(file, JSON.stringify(legacy), 'utf8');
    server = await startServer(file);
    const api = createJobsApi(server.url);

    const initial = await api.schedule();
    assert.equal(initial.date, legacy.date);
    assert.deepEqual(initial.days.map(day => day.date), ['2026-12-31', '2027-01-01', '2027-01-02']);
    assert.deepEqual(initial.days[1], legacy);
    assert.deepEqual(await api.list(), legacy);
    assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), legacy);

    const ids = initial.days.flatMap(day => day.jobs.map(job => job.id));
    assert.equal(new Set(ids).size, ids.length);
    const previous = initial.days[0].jobs.find(job => job.followUp);
    assert.ok(previous);
    const tomorrow = initial.days[2].jobs[0];
    assert.equal(tomorrow.status, 'planned');

    const handled = await api.update(previous.id, {
      acknowledge: { late: false, followUp: true, expectedUpdatedAt: previous.updatedAt },
    });
    const updated = await api.update(tomorrow.id, { fieldNote: 'Lagt merke til fra kontoret.' });
    assert.equal(handled.handled.followUp, true);
    assert.deepEqual(await api.list(), legacy);

    await server.stop();
    server = undefined;
    server = await startServer(file);
    const reopened = createJobsApi(server.url);
    const persisted = await reopened.schedule();
    assert.deepEqual(persisted.days[0].jobs.find(job => job.id === previous.id), handled);
    assert.deepEqual(persisted.days[2].jobs.find(job => job.id === tomorrow.id), updated);
    assert.deepEqual(await reopened.list(), legacy);
  } finally {
    await server?.stop();
    await rm(folder, { recursive: true, force: true });
  }
});
