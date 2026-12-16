// Ekte posisjon via nettleseren (Geolocation API).
// Ingen tredjeparts-API – bare det telefonen/PC-en allerede har.

import type { LatLng } from './types';
import { DEMO_ME } from './osm';

export interface LocationFix {
  point: LatLng;
  accuracyMeters?: number;
  at: number;
}

export type LocationErrorKind = 'unsupported' | 'denied' | 'unavailable' | 'timeout' | 'insecure';

function mapError(err: GeolocationPositionError): LocationErrorKind {
  if (err.code === err.PERMISSION_DENIED) return 'denied';
  if (err.code === err.TIMEOUT) return 'timeout';
  return 'unavailable';
}

function toFix(pos: GeolocationPosition): LocationFix {
  return {
    point: { lat: pos.coords.latitude, lon: pos.coords.longitude },
    accuracyMeters: pos.coords.accuracy,
    at: pos.timestamp,
  };
}

export function canUseGeolocation(): boolean {
  if (typeof window === 'undefined') return false;
  if (!navigator.geolocation) return false;
  // Noen innebygde nettlesere regnes ikke som sikre (secure context)
  if (window.isSecureContext === false) return false;
  return true;
}

function once(options: PositionOptions): Promise<LocationFix> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      pos => resolve(toFix(pos)),
      err => reject(err),
      options,
    );
  });
}

// Prøver først rask Wi‑Fi-posisjon, deretter mer nøyaktig GPS
export async function getMyLocation(): Promise<LocationFix> {
  if (!navigator.geolocation) throw new Error('unsupported');
  if (window.isSecureContext === false) throw new Error('insecure');

  try {
    return await once({
      enableHighAccuracy: false,
      maximumAge: 60_000,
      timeout: 8_000,
    });
  } catch (first) {
    const kind = first instanceof GeolocationPositionError ? mapError(first) : 'unavailable';
    if (kind === 'denied') throw new Error('denied');
    try {
      return await once({
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 20_000,
      });
    } catch (second) {
      if (second instanceof GeolocationPositionError) throw new Error(mapError(second));
      throw new Error('unavailable');
    }
  }
}

// En GPS-forespørsel per kart. watchPosition ber også om tillatelse og kan stoppes.
export function watchMyLocation(handlers: {
  onFix: (fix: LocationFix) => void;
  onError?: (kind: LocationErrorKind) => void;
}): () => void {
  if (!navigator.geolocation) {
    handlers.onError?.('unsupported');
    return () => {};
  }
  if (window.isSecureContext === false) {
    handlers.onError?.('insecure');
    return () => {};
  }

  let cancelled = false;
  let gotFix = false;
  const watchId = navigator.geolocation.watchPosition(
    pos => {
      if (cancelled) return;
      gotFix = true;
      handlers.onFix(toFix(pos));
    },
    err => {
      if (cancelled) return;
      const kind = mapError(err);
      if (!gotFix || kind === 'denied') handlers.onError?.(kind);
    },
    {
      enableHighAccuracy: false,
      maximumAge: 15_000,
      timeout: 25_000,
    },
  );

  return () => {
    if (cancelled) return;
    cancelled = true;
    navigator.geolocation.clearWatch(watchId);
  };
}

// Rett linje mellom to punkter (godt nok til "hvor langt er det")
export function distanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatDistance(meters: number, lang = 'nb-NO'): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  const km = meters / 1000;
  return `${km.toLocaleString(lang, { maximumFractionDigits: 1 })} km`;
}

export function resolveMe(fix: LocationFix | null): LatLng {
  return fix?.point ?? DEMO_ME;
}
