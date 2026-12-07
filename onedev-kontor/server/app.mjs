import { createServer } from 'node:http';
import { createJobStore, JobChangedError } from './jobStore.mjs';
import { validateJobUpdate } from './jobValidation.mjs';

const MAX_BODY_BYTES = 16_384;

async function readUpdate(request) {
  let text = '';
  let bytes = 0;
  request.setEncoding('utf8');
  for await (const chunk of request) {
    bytes += Buffer.byteLength(chunk);
    if (bytes <= MAX_BODY_BYTES) text += chunk;
  }
  if (bytes > MAX_BODY_BYTES) throw new Error('Oppdateringen er for stor.');
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Oppdateringen må være gyldig JSON.');
  }
}

function send(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(data));
}

export function createJobsServer({ filePath, allowedOrigins = [] }) {
  const store = createJobStore(filePath);

  return createServer(async (request, response) => {
    const schedule = request.url === '/api/schedule';
    const list = schedule || request.url === '/api/jobs';
    const job = request.url?.match(/^\/api\/jobs\/([a-zA-Z0-9_-]+)$/);
    if (!list && !job) return send(response, 404, { error: 'Ukjent adresse.' });

    // Vite sender /api videre lokalt, så nettleseren bruker samme adresse som for resten av appen.
    // For kall fra en annen nettadresse sjekker vi lista over adresser vi har lagt inn.
    const origin = request.headers.origin;
    response.setHeader('Vary', 'Origin');
    if (origin && origin !== `http://${request.headers.host}` && !allowedOrigins.includes(origin)) {
      return send(response, 403, { error: 'Nettleserens adresse er ikke tillatt i demoen.' });
    }
    if (origin) response.setHeader('Access-Control-Allow-Origin', origin);

    if (request.method === 'OPTIONS') {
      response.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      return response.end();
    }
    // Feltappen får demodagen fra /api/jobs. Kontoret bruker /api/schedule for å bla mellom datoene.
    if (list && request.method === 'GET') return send(response, 200, schedule ? store.schedule() : store.list());

    if (!job || request.method !== 'PATCH') {
      response.setHeader('Allow', list ? 'GET, OPTIONS' : 'PATCH, OPTIONS');
      return send(response, 405, { error: 'Metoden støttes ikke her.' });
    }
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return send(response, 415, { error: 'Bruk Content-Type application/json.' });
    }

    let changes;
    try {
      changes = validateJobUpdate(await readUpdate(request));
    } catch (err) {
      return send(response, 400, { error: err.message });
    }

    try {
      const updated = store.update(job[1], changes);
      return updated
        ? send(response, 200, updated)
        : send(response, 404, { error: 'Fant ikke oppdraget.' });
    } catch (err) {
      if (err instanceof JobChangedError) return send(response, 409, { error: err.message });
      console.error('Kunne ikke lagre endringen:', err.message);
      return send(response, 500, { error: 'Kunne ikke lagre oppdateringen.' });
    }
  });
}
