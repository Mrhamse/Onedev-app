import type { JobList, JobSchedule, JobUpdate, SharedJob } from './jobContract';

// Lokalt bruker vi /api via Vite. baseUrl brukes hvis API-et ligger på en egen nettadresse.
export function createJobsApi(baseUrl = '') {
  const api = baseUrl.replace(/\/+$/, '') + '/api';
  const endpoint = api + '/jobs';

  async function request<T>(url: string, options: RequestInit): Promise<T> {
    const response = await fetch(url, { cache: 'no-store', ...options });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.error ?? `Kunne ikke hente eller lagre oppdrag (${response.status}).`);
    }
    return response.json() as Promise<T>;
  }

  return {
    list(signal?: AbortSignal) {
      return request<JobList>(endpoint, { signal });
    },

    schedule(signal?: AbortSignal) {
      return request<JobSchedule>(api + '/schedule', { signal });
    },

    update(id: string, changes: JobUpdate) {
      return request<SharedJob>(`${endpoint}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changes),
      });
    },
  };
}
