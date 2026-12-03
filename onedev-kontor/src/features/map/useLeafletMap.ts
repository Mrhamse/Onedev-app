import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const osmAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const addressAttribution = ' · Adresser: &copy; <a href="https://www.kartverket.no/">Kartverket</a>';

export function useLeafletMap(showAddressAttribution = false) {
  const container = useRef<HTMLDivElement>(null);
  const instance = useRef<L.Map | undefined>(undefined);
  const [tilesUnavailable, setTilesUnavailable] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = L.map(container.current, {
      zoomControl: false,
      scrollWheelZoom: false,
      zoomAnimation: !reduceMotion,
      fadeAnimation: !reduceMotion,
    });
    instance.current = map;
    L.control.zoom({ position: 'topright', zoomInTitle: 'Zoom inn', zoomOutTitle: 'Zoom ut' }).addTo(map);
    map.attributionControl?.setPrefix(false);

    const attribution = showAddressAttribution ? osmAttribution + addressAttribution : osmAttribution;
    const tiles = L.tileLayer(tileUrl, { attribution, maxZoom: 19 }).addTo(map);
    let loadedSomeTiles = false;
    tiles.on('loading', () => { loadedSomeTiles = false; });
    tiles.on('tileload', () => { loadedSomeTiles = true; });
    tiles.on('load', () => { setTilesUnavailable(!loadedSomeTiles); });

    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      tiles.off();
      map.remove();
      instance.current = undefined;
    };
  }, [showAddressAttribution]);

  return { container, instance, tilesUnavailable };
}
