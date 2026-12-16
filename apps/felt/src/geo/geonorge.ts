// Kartverket sitt adresse-API (Geonorge).
// Gratis, ingen nøkkel. Brukes til å finne lat/lon for norske adresser.
// Dok: https://api.kartverket.no/adresser/v1/

import type { GeoAddress, LatLng } from './types';

const BASE = 'https://api.kartverket.no/adresser/v1';

interface GeonorgePunkt {
  epsg?: string;
  lat: number;
  lon: number;
}

interface GeonorgeAdresse {
  adressetekst?: string;
  adressenavn?: string;
  nummer?: number | null;
  postnummer?: string;
  poststed?: string;
  kommunenavn?: string;
  representasjonspunkt?: GeonorgePunkt;
}

interface GeonorgeSokResponse {
  adresser?: GeonorgeAdresse[];
}

function mapAdresse(a: GeonorgeAdresse): GeoAddress | null {
  const p = a.representasjonspunkt;
  if (!p || typeof p.lat !== 'number' || typeof p.lon !== 'number') return null;
  return {
    label: a.adressetekst ?? a.adressenavn ?? '',
    street: a.adressenavn ?? '',
    number: a.nummer ?? null,
    postalCode: a.postnummer,
    city: a.poststed,
    municipality: a.kommunenavn,
    point: { lat: p.lat, lon: p.lon },
  };
}

// Vanlig søk, for eksempel "Kirkegata 24 Oslo"
export async function searchAddress(query: string, limit = 5): Promise<GeoAddress[]> {
  const q = query.trim();
  if (!q) return [];
  const url = `${BASE}/sok?sok=${encodeURIComponent(q)}&treffPerSide=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geonorge ${res.status}`);
  const data = (await res.json()) as GeonorgeSokResponse;
  return (data.adresser ?? []).map(mapAdresse).filter((a): a is GeoAddress => a != null);
}

export async function lookupAddress(query: string): Promise<GeoAddress | null> {
  const hits = await searchAddress(query, 1);
  return hits[0] ?? null;
}

// 3 desimaler er omtrent 100 meter. Kartverket trenger ikke nøyaktig GPS.
function coarse(n: number): number {
  return Math.round(n * 1000) / 1000;
}

// Finn adresser nær et punkt (brukes bl.a. fra GPS)
export async function searchNear(point: LatLng, radiusMeters = 200, limit = 10, signal?: AbortSignal): Promise<GeoAddress[]> {
  const lat = coarse(point.lat);
  const lon = coarse(point.lon);
  const url =
    `${BASE}/punktsok?lat=${lat}&lon=${lon}` +
    `&radius=${radiusMeters}&treffPerSide=${limit}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Geonorge ${res.status}`);
  const data = (await res.json()) as GeonorgeSokResponse;
  return (data.adresser ?? []).map(mapAdresse).filter((a): a is GeoAddress => a != null);
}

// Slår opp alle jobbene samtidig. Hvis en feiler, hopper vi bare over den.
export async function lookupMany(
  items: { id: string; address: string }[],
): Promise<Map<string, LatLng>> {
  const out = new Map<string, LatLng>();
  await Promise.all(
    items.map(async ({ id, address }) => {
      try {
        const hit = await lookupAddress(address);
        if (hit) out.set(id, hit.point);
      } catch {
        // Da bruker appen reservekoordinatene i jobs.ts
      }
    }),
  );
  return out;
}

// GPS → nærmeste offisielle adresse
export async function nearestAddress(
  point: LatLng,
  radiusMeters = 150,
  signal?: AbortSignal,
): Promise<GeoAddress | null> {
  const hits = await searchNear(point, radiusMeters, 1, signal);
  return hits[0] ?? null;
}
