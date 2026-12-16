// OpenStreetMap-fliser + egne markører til Leaflet.
// Flisene er gratis, men kildehenvisningen nederst på kartet må være med.

import L from 'leaflet';
import type { LatLng } from './types';

export const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' +
  ' · adresser via <a href="https://kartverket.no">Kartverket</a>';

export const OSLO_CENTER: LatLng = { lat: 59.9139, lon: 10.7522 };

// Brukes bare hvis GPS ikke er tilgjengelig (midt blant demojobbene)
export const DEMO_ME: LatLng = { lat: 59.9215, lon: 10.7385 };

export function addOsmTiles(map: L.Map): L.TileLayer {
  return L.tileLayer(OSM_TILE_URL, {
    attribution: OSM_ATTRIBUTION,
    maxZoom: 19,
  }).addTo(map);
}

// Nummererte pins i app-fargene (ikke standard Leaflet-ikon).
// Teksten settes med textContent, så den ikke kan bli til HTML senere.
export function jobMarkerIcon(label: string, done: boolean): L.DivIcon {
  const el = document.createElement('div');
  el.className = 'onedev-pin-inner';
  el.style.background = done ? '#98A2B3' : '#0B5D6B';
  el.textContent = label;
  return L.divIcon({
    className: 'onedev-pin',
    html: el,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

// Blå = posisjon deles. Grå = pause / skjult (prikken skal fortsatt synes).
export function meMarkerIcon(active: boolean): L.DivIcon {
  const bg = active ? '#2563EB' : '#98A2B3';
  return L.divIcon({
    className: 'onedev-me',
    html: `<div class="onedev-me-inner${active ? ' on' : ''}" style="background:${bg}"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}
