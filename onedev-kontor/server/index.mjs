import { fileURLToPath } from 'node:url';
import { createJobsServer } from './app.mjs';

const host = process.env.API_HOST || '127.0.0.1';
const port = Number(process.env.API_PORT || 3001);
const filePath = process.env.JOBS_FILE || fileURLToPath(new URL('../.data/jobs.json', import.meta.url));
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean);

createJobsServer({ filePath, allowedOrigins }).listen(port, host, () => {
  console.log(`OneDev demo-API: http://${host}:${port}/api/jobs`);
});
