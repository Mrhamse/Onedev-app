// start.mjs – starter hele OneDev-prototypen med én kommando: node start.mjs
//
// Skriptet er laget for eksaminator. Det gjør dette, i denne rekkefølgen:
//   1. Sjekker at Node er 22.14 eller nyere.
//   2. Sjekker at portene 3001, 5173 og 5174 er ledige.
//   3. Kjører «npm ci» én gang i roten hvis node_modules mangler (npm workspaces
//      installerer pakkene til begge appene).
//   4. Starter serveren (API), feltappen og kontorwebben.
//   5. Venter til alle tre svarer, og åpner feltappen og kontorwebben i hver sin fane.
//   6. Skriver hvor appene ligger og hvilke demokontoer som finnes.
//   7. Stopper alle tre ordentlig ved Ctrl+C, eller hvis én av dem krasjer.
//
// Bare moduler som følger med Node brukes. Ingen ekstra npm-pakker.
// Sikkerhet: alt lytter bare på 127.0.0.1, altså bare denne PC-en.
// API-et har ingen innlogging, så det skal aldri åpnes for nettverket (0.0.0.0).

import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { request } from 'node:http';
import { connect } from 'node:net';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// Faste innstillinger
// ---------------------------------------------------------------------------

// Mappa der start.mjs ligger, altså roten av prosjektet.
const ROOT = dirname(fileURLToPath(import.meta.url));
// Mappene til appene (npm workspaces): feltappen og kontorwebben med serveren.
const FELT = join(ROOT, 'apps', 'felt');
const KONTOR = join(ROOT, 'apps', 'kontor');

const HOST = '127.0.0.1';
const PORTS = { api: 3001, felt: 5173, kontor: 5174 };
const KONTOR_URL = `http://${HOST}:${PORTS.kontor}`;
// Feltappen åpnes gjennom kontorwebbens adresse (/felt/), ikke direkte på 5173.
const FELT_URL = `${KONTOR_URL}/felt/`;

// Hvor lenge vi venter på at alle tre svarer. Første oppstart av Vite kan ta tid på en treg PC.
const WAIT_LIMIT_MS = 120_000;

const IS_WINDOWS = process.platform === 'win32';

// ---------------------------------------------------------------------------
// Steg 1: sjekk Node-versjonen
// ---------------------------------------------------------------------------

// Kontorwebben krever Node 22.14 eller nyere (se "engines" i apps/kontor/package.json).
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 14)) {
  console.error(`\nDu har Node ${process.versions.node}. Prosjektet trenger Node 22.14 eller nyere.`);
  console.error('Last ned og installer siste LTS-versjon fra https://nodejs.org og kjør «node start.mjs» på nytt.\n');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Hjelpefunksjoner
// ---------------------------------------------------------------------------

// Sjekker om noe allerede lytter på en port. Vi prøver bare å KOBLE TIL porten.
// Får vi svar, er den opptatt. Vi åpner ingen port selv for å sjekke dette.
function portIsBusy(port) {
  return new Promise(resolve => {
    const socket = connect({ host: HOST, port });
    socket.setTimeout(1000);
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('timeout', () => { socket.destroy(); resolve(false); });
    socket.once('error', () => resolve(false)); // ECONNREFUSED = ingen lytter = ledig
  });
}

// Gjør en enkel GET-forespørsel og gir tilbake statuskode og tekst. Feil gir status 0.
function httpGet(url) {
  return new Promise(resolve => {
    const req = request(url, { method: 'GET', timeout: 3000 }, res => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, body }));
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve({ status: 0, body: '' }));
    req.end();
  });
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// ---------------------------------------------------------------------------
// Steg 2: sjekk at portene er ledige
// ---------------------------------------------------------------------------

async function checkPorts() {
  const names = { api: 'serveren (API)', felt: 'feltappen', kontor: 'kontorwebben' };
  const busy = [];
  for (const [key, port] of Object.entries(PORTS)) {
    if (await portIsBusy(port)) busy.push(`  Port ${port} (brukes av ${names[key]}) er opptatt.`);
  }
  if (busy.length > 0) {
    console.error('\nKan ikke starte, fordi noe annet allerede bruker disse portene:');
    console.error(busy.join('\n'));
    console.error('\nKjører prosjektet allerede i et annet vindu? Stopp det med Ctrl+C der.');
    console.error('Ellers: lukk programmet som bruker porten, eller start PC-en på nytt. Se README.md.\n');
    process.exit(1);
  }
  console.log('✓ Portene 3001, 5173 og 5174 er ledige.');
}

// ---------------------------------------------------------------------------
// Steg 3: installer pakker med npm ci hvis node_modules mangler
// ---------------------------------------------------------------------------

// Om npm på Windows: npm heter egentlig npm.cmd der. Nyere Node (fra 18.20.2 og 20.12.2)
// nekter å starte .cmd-filer uten skall, og gir feilen EINVAL. Derfor kjører vi
// kommandoen gjennom skallet (shell: true). Det er trygt her, fordi teksten «npm ci»
// er fast og ikke inneholder noe brukeren har skrevet. Samme kode virker på Mac og Linux.
function npmCi(cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn('npm ci', { cwd, shell: true, stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', code => (code === 0 ? resolve() : reject(new Error(`npm ci stoppet med kode ${code}`))));
  });
}

async function installIfMissing() {
  // Med npm workspaces installeres pakkene til begge appene med én «npm ci» i roten.
  const folders = [
    { cwd: ROOT, name: 'roten (feltappen og kontorwebben)' },
  ];
  for (const [i, { cwd, name }] of folders.entries()) {
    const step = `[${i + 1}/${folders.length}]`;
    if (existsSync(join(cwd, 'node_modules'))) {
      console.log(`✓ ${step} Pakkene i ${name} er allerede installert.`);
      continue;
    }
    console.log(`… ${step} Installerer pakker i ${name} med npm ci. Dette kan ta et par minutter og krever internett.`);
    try {
      await npmCi(cwd);
    } catch (err) {
      console.error(`\nKunne ikke installere pakkene i ${name}: ${err.message}`);
      console.error('Sjekk internettforbindelsen og prøv igjen.\n');
      process.exit(1);
    }
    console.log(`✓ ${step} Ferdig med ${name}.`);
  }

  // Vite må finnes for begge appene. Mangler den, er node_modules ufullstendig.
  for (const app of [FELT, KONTOR]) {
    if (!viteIn(app)) {
      console.error(`\nFant ikke Vite for ${app}. Slett node_modules i roten og kjør «node start.mjs» på nytt.\n`);
      process.exit(1);
    }
  }
}

// ---------------------------------------------------------------------------
// Steg 4: start de tre prosessene
// ---------------------------------------------------------------------------

// Vi starter Node direkte (process.execPath) i stedet for «npm run …». Da trengs
// ikke npm.cmd eller et skall, det virker likt på alle systemer, og vi vet nøyaktig
// hvilken prosess vi skal stoppe til slutt. Argumentene er de samme som i
// docs/dokumentasjon-mlkias.md og apps/kontor/README.md.
//
// Med npm workspaces kan Vite ligge to steder: i appens egen node_modules (når appene bruker
// ulike Vite-versjoner) eller i node_modules i roten (felles). Vi bruker appens egen først.
function viteIn(app) {
  const candidates = [
    join(app, 'node_modules', 'vite', 'bin', 'vite.js'),
    join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'),
  ];
  return candidates.find(existsSync);
}

const SERVICES = [
  {
    // Serveren (API) med oppdragene. Kjøres uten --watch, fordi eksaminator ikke endrer kode.
    tag: 'server',
    cwd: KONTOR,
    args: () => ['server/index.mjs'],
    env: { API_HOST: HOST, API_PORT: String(PORTS.api) },
  },
  {
    // Feltappen under /felt/, så kontorwebben kan vise den på sin egen adresse.
    tag: 'felt',
    cwd: FELT,
    args: () => [viteIn(FELT), '--host', HOST, '--port', String(PORTS.felt), '--base', '/felt/', '--strictPort'],
    env: {},
  },
  {
    // Kontorwebben. FIELD_APP_PORT kobler den til feltappen, og API_PROXY_TARGET peker på serveren.
    // Miljøvariablene settes her i skriptet, så det virker likt i PowerShell, cmd, Mac og Linux.
    tag: 'kontor',
    cwd: KONTOR,
    args: () => [viteIn(KONTOR), '--host', HOST, '--port', String(PORTS.kontor), '--strictPort'],
    env: { FIELD_APP_PORT: String(PORTS.felt), API_PROXY_TARGET: `http://${HOST}:${PORTS.api}` },
  },
];

const children = []; // { tag, child }
let stopping = false;

function startServices() {
  for (const service of SERVICES) {
    // args er en funksjon, så Vite slås opp etter at npm ci har installert pakkene.
    const child = spawn(process.execPath, service.args(), {
      cwd: service.cwd,
      env: { ...process.env, ...service.env },
      stdio: ['ignore', 'pipe', 'pipe'],
      // På Mac og Linux får hver prosess sin egen prosessgruppe, så vi kan stoppe
      // den og alle underprosessene (for eksempel esbuild) på én gang.
      // På Windows ville detached åpnet et nytt vindu, så der bruker vi taskkill i stedet.
      detached: !IS_WINDOWS,
    });

    // Skriv ut det prosessen sier, med navnet foran, så det er lett å se hvem som sier hva.
    for (const stream of [child.stdout, child.stderr]) {
      createInterface({ input: stream }).on('line', line => {
        if (line.trim()) console.log(`[${service.tag}] ${line}`);
      });
    }

    // Hvis en prosess stopper av seg selv (krasjer), stopper vi alle.
    child.on('exit', (code, signal) => {
      child.exited = true;
      if (stopping) return;
      // Vent litt: ved Ctrl+C får også underprosessene signalet, og kan stoppe før oss.
      setTimeout(() => {
        if (!stopping) stopAll(`${service.tag} stoppet uventet (kode ${code ?? signal}).`, 1);
      }, 500);
    });
    child.on('error', err => {
      if (!stopping) stopAll(`Kunne ikke starte ${service.tag}: ${err.message}`, 1);
    });

    children.push({ tag: service.tag, child });
  }
  console.log('… Starter serveren, feltappen og kontorwebben.');
}

// ---------------------------------------------------------------------------
// Steg 5: vent til alt svarer, og åpne nettleseren
// ---------------------------------------------------------------------------

async function waitUntilReady() {
  const checks = [
    { name: 'serveren', url: `http://${HOST}:${PORTS.api}/api/jobs` },
    { name: 'feltappen', url: `http://${HOST}:${PORTS.felt}/felt/` },
    { name: 'kontorwebben', url: `${KONTOR_URL}/` },
    { name: 'feltappen via kontorwebben', url: FELT_URL },
  ];
  const deadline = Date.now() + WAIT_LIMIT_MS;
  const ready = new Set();

  while (ready.size < checks.length) {
    if (stopping) return false;
    for (const check of checks) {
      if (ready.has(check.name)) continue;
      const { status } = await httpGet(check.url);
      if (status === 200) {
        ready.add(check.name);
        console.log(`✓ ${check.name} svarer.`);
      }
    }
    if (ready.size === checks.length) break;
    if (Date.now() > deadline) {
      const missing = checks.filter(c => !ready.has(c.name)).map(c => c.name).join(', ');
      stopAll(`Fikk ikke svar fra ${missing} innen ${WAIT_LIMIT_MS / 1000} sekunder.`, 1);
      return false;
    }
    await sleep(500);
  }

  // Sjekk at kontorwebben er koblet til feltappen. Vite legger verdien __FIELD_APP_DEMO__
  // (fra FIELD_APP_PORT) i /@vite/env. Er den false, ser ikke kontoret feltappens data.
  const env = await httpGet(`${KONTOR_URL}/@vite/env`);
  if (/__FIELD_APP_DEMO__"?\s*:\s*true/.test(env.body)) {
    console.log('✓ kontorwebben er koblet til feltappen.');
  } else {
    console.warn('! Klarte ikke å bekrefte at kontorwebben er koblet til feltappen.');
  }
  return true;
}

// Åpner adressen i standard nettleser. Adressen er fast, ikke noe brukeren har skrevet.
function openBrowser(url) {
  let command;
  let args;
  if (IS_WINDOWS) {
    // «start» er en del av cmd. Den tomme "" er vindustittelen som start krever.
    command = 'cmd';
    args = ['/c', 'start', '""', url];
  } else if (process.platform === 'darwin') {
    command = 'open';
    args = [url];
  } else {
    command = 'xdg-open';
    args = [url];
  }
  try {
    const opener = spawn(command, args, { stdio: 'ignore', detached: true, windowsVerbatimArguments: true });
    opener.on('error', () => console.log(`Åpne denne adressen selv i nettleseren: ${url}`));
    opener.unref();
  } catch {
    console.log(`Åpne denne adressen selv i nettleseren: ${url}`);
  }
}

// ---------------------------------------------------------------------------
// Steg 6: melding til eksaminator
// ---------------------------------------------------------------------------

// Demokontoene er hentet fra koden:
//   apps/kontor/src/features/login/demoAccounts.ts (kontorwebben)
//   apps/felt/src/data/users.ts (feltappen)
// SMS-koden i feltappen er tilfeldig hver gang (apps/felt/src/screens/Onboarding.tsx),
// så vi skriver ikke noe fast tall her.
// Alle navn og e-poster er fiktive.
function printWelcome() {
  console.log(`
==============================================================
  OneDev «Dagen i felt» kjører
==============================================================
  Begge er åpnet i hver sin fane i nettleseren din:
  Kontorwebben:  ${KONTOR_URL}
  Feltappen:     ${FELT_URL}
  (Kontoret ser det som skjer i feltappen fordi begge
   fanene er i samme nettleser. Lukket du en fane, åpne
   adressen igjen i samme nettleser.)

  Demokontoer (passordet sjekkes ikke i demoen):
    Kontorwebben:  kontor@onedev.example  (Kontormedarbeider)
                   leder@onedev.example   (Leder)
                   eller trykk på en av demoknappene
    Feltappen:     ansatt@example.com     (Ansatt i felt)
                   eller trykk «Demo: ansatt»
                   SMS-koden fylles inn av seg selv etter
                   noen sekunder (den er tilfeldig hver gang)

  Trykk Ctrl+C i dette vinduet for å stoppe alt.
==============================================================
`);
}

// ---------------------------------------------------------------------------
// Steg 7: stopp alt ordentlig
// ---------------------------------------------------------------------------

// Stopper én prosess med alle underprosessene.
function killTree(child) {
  if (child.exited || !child.pid) return;
  if (IS_WINDOWS) {
    // /T stopper hele treet (også esbuild), /F tvinger det. Feil ignoreres hvis den alt er borte.
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    // Minus foran pid betyr hele prosessgruppen.
    try { process.kill(-child.pid, 'SIGTERM'); } catch { /* allerede stoppet */ }
  }
}

async function stopAll(reason, exitCode) {
  if (stopping) return;
  stopping = true;
  console.log(`\n${reason}\nStopper serveren, feltappen og kontorwebben …`);

  for (const { child } of children) killTree(child);

  // Vent til alle har stoppet, maks 5 sekunder.
  const deadline = Date.now() + 5000;
  while (children.some(({ child }) => !child.exited) && Date.now() < deadline) await sleep(100);

  // På Mac og Linux: tving gjenværende prosesser (SIGKILL) hvis de ikke stoppet av seg selv.
  if (!IS_WINDOWS) {
    for (const { child } of children) {
      if (!child.exited) try { process.kill(-child.pid, 'SIGKILL'); } catch { /* borte */ }
    }
  }

  // Til slutt: sjekk at portene faktisk er ledige igjen.
  const stillBusy = [];
  for (const port of Object.values(PORTS)) if (await portIsBusy(port)) stillBusy.push(port);
  if (stillBusy.length > 0) {
    console.warn(`! Port ${stillBusy.join(', ')} er fortsatt i bruk. Lukk terminalen, eller se README.md.`);
  } else {
    console.log('✓ Alt er stoppet. Portene 3001, 5173 og 5174 er ledige igjen.');
  }
  process.exit(exitCode);
}

// Siste sikring: hvis Node avslutter på en annen måte, stoppes prosessene likevel.
process.on('exit', () => {
  for (const { child } of children) killTree(child);
});

// ---------------------------------------------------------------------------
// Kjør stegene
// ---------------------------------------------------------------------------

console.log(`\nOneDev-prototypen – oppstart (Node ${process.versions.node})\n`);
await checkPorts();
await installIfMissing();

// Ctrl+C (SIGINT), lukket vindu (SIGHUP, SIGBREAK på Windows) og vanlig stopp (SIGTERM).
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) {
  process.on(signal, () => stopAll('Stopper fordi du trykket Ctrl+C eller lukket vinduet.', 0));
}
process.on('uncaughtException', err => stopAll(`Uventet feil i start.mjs: ${err.message}`, 1));

startServices();
if (await waitUntilReady()) {
  // Åpne feltappen først og kontorwebben sist, i hver sin fane i standard nettleser.
  // Da er kontoret fanen eksaminator ser når nettleseren kommer opp.
  // Begge bruker kontorwebbens adresse (5174), så de deler lagring i nettleseren
  // og kontoret ser det som skjer i feltappen.
  openBrowser(FELT_URL);
  // Kort pause, så nettleseren rekker å åpne den første fanen før den neste.
  // Uten pausen kan fanene komme i feil rekkefølge, eller den andre kan forsvinne
  // mens nettleseren fortsatt starter.
  await sleep(1500);
  openBrowser(KONTOR_URL);
  printWelcome();
}