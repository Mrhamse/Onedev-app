import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Coordinates } from './addressLocations';
import { useLeafletMap } from './useLeafletMap';

const oslo: Coordinates = [59.9139, 10.7522];

export interface MapMarker {
  id: string;
  label: string;
  number: number;
  point: Coordinates;
}

export interface MapSelection {
  id?: string;
  zoomed: boolean;
}

function addMarker(map: L.Map, { point, id }: MapMarker, onSelect: (id: string) => void) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'map-pin';
  L.DomEvent.disableClickPropagation(button);
  button.addEventListener('click', () => onSelect(id));

  const marker = L.marker(point, {
    keyboard: false,
    icon: L.divIcon({ html: button, className: 'office-map-marker', iconSize: [44, 44], iconAnchor: [22, 22] }),
  }).addTo(map);
  button.addEventListener('focus', () => map.panInside(marker.getLatLng(), { padding: [28, 28], animate: false }));
  return { marker, button };
}

export function MapCanvas({ markers, selection, selectedId, onSelect }: {
  markers: MapMarker[];
  selection: MapSelection;
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const { container, instance, tilesUnavailable } = useLeafletMap(true);
  const initialized = useRef(false);
  const markerEntries = useRef(new Map<string, ReturnType<typeof addMarker>>());
  const target = selection.zoomed ? markers.find(marker => marker.id === selection.id)?.point : undefined;
  // Polling kan endre status hvert andre sekund. Flytt kartet bare når koordinater eller kartvalg endres.
  const boundsKey = JSON.stringify(target ? [target] : markers.map(marker => marker.point));
  const zoomToTarget = Boolean(target);

  useEffect(() => {
    const entries = markerEntries.current;
    return () => {
      entries.clear();
      initialized.current = false;
    };
  }, []);

  useEffect(() => {
    const map = instance.current;
    if (!map) return;
    const entries = markerEntries.current;
    const visibleIds = new Set(markers.map(marker => marker.id));
    for (const [id, entry] of entries) {
      if (visibleIds.has(id)) continue;
      entry.marker.remove();
      entries.delete(id);
    }

    for (const item of markers) {
      const entry = entries.get(item.id) ?? addMarker(map, item, onSelect);
      entries.set(item.id, entry);
      const { marker, button } = entry;
      if (!marker.getLatLng().equals(item.point)) marker.setLatLng(item.point);
      const number = String(item.number);
      if (button.textContent !== number) button.textContent = number;
      if (button.getAttribute('aria-label') !== item.label) button.setAttribute('aria-label', item.label);
      const active = item.id === selectedId;
      if (button.getAttribute('aria-pressed') !== String(active)) {
        button.setAttribute('aria-pressed', String(active));
        marker.setZIndexOffset(active ? 1000 : 0);
      }
    }
  }, [instance, markers, onSelect, selectedId]);

  useEffect(() => {
    const map = instance.current;
    if (!map) return;
    const points: Coordinates[] = JSON.parse(boundsKey);
    const animate = initialized.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (initialized.current) map.stop();
    if (zoomToTarget && animate) {
      map.flyTo(points[0], 17, { duration: 0.55 });
    } else if (zoomToTarget) {
      map.setView(points[0], 17, { animate: false });
    } else if (points.length) {
      // La det være plass til 44-pikslers kartkontroller på høyre side og langs bunnen.
      map.fitBounds(points, { paddingTopLeft: [38, 38], paddingBottomRight: [82, 70], maxZoom: 15, animate });
    } else {
      map.setView(oslo, 13, { animate: false });
    }
    initialized.current = true;
  }, [instance, boundsKey, selection, zoomToTarget]);

  return (
    <>
      <div ref={container} className="map" role="region" aria-label="Interaktivt oppdragskart" />
      {tilesUnavailable && <p className="map-caption" role="status">Kartbakgrunnen kunne ikke lastes. Du kan fortsatt bruke oppdragslisten.</p>}
    </>
  );
}
