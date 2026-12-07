export type Coordinates = [number, number];

interface AddressHit {
  adressetekst?: string;
  adressetekstutenadressetilleggsnavn?: string;
  postnummer?: string;
  poststed?: string;
  representasjonspunkt?: { lat: number; lon: number };
}

function addressKey(address: string) {
  return address.normalize('NFC').toLocaleLowerCase('nb-NO').replace(/[\s,]+/g, ' ').trim();
}

// Samme reservepunkter som i feltappen. Kartverket har andre postnumre for to av dem.
const demoLocations = new Map<string, { point: Coordinates; officialAddress?: string }>([
  [addressKey('Storgata 87, 0182 Oslo'), { point: [59.917472689970985, 10.757076731959526] }],
  [addressKey('Kirkegata 24, 0153 Oslo'), { point: [59.91121330633828, 10.74485264310285] }],
  [addressKey('Thereses gate 12, 0168 Oslo'), {
    point: [59.930713889354976, 10.733815605360455], officialAddress: 'Thereses gate 12, 0452 Oslo',
  }],
  [addressKey('Bogstadveien 40, 0355 Oslo'), {
    point: [59.92693469965343, 10.719948179046789], officialAddress: 'Bogstadveien 40A, 0366 Oslo',
  }],
]);

// Flere dager kan ha oppdrag på samme adresse. Da gjenbruker vi oppslaget.
const resolved = new Map<string, Coordinates>();
const inFlight = new Map<string, Promise<Coordinates | undefined>>();

export function knownCoordinates(address: string): Coordinates | undefined {
  const key = addressKey(address);
  return resolved.get(key) ?? demoLocations.get(key)?.point;
}

async function searchAddress(address: string): Promise<Coordinates | undefined> {
  const url = new URL('https://api.kartverket.no/adresser/v1/sok');
  url.searchParams.set('sok', address);
  url.searchParams.set('treffPerSide', '10');
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) return;

  const data = await response.json() as { adresser?: AddressHit[] };
  const key = addressKey(address);
  // Trefflista kan starte med et annet husnummer. Bruk adressen med riktig poststed og postnummer.
  const hit = data.adresser?.find(item => {
    const street = item.adressetekstutenadressetilleggsnavn ?? item.adressetekst;
    if (!street || !item.postnummer || !item.poststed) return false;
    return addressKey(`${street} ${item.postnummer} ${item.poststed}`) === key;
  });
  const point = hit?.representasjonspunkt;
  if (!point || !Number.isFinite(point.lat) || !Number.isFinite(point.lon)) return;
  if (Math.abs(point.lat) <= 90 && Math.abs(point.lon) <= 180) return [point.lat, point.lon];
}

export async function lookupCoordinates(address: string): Promise<Coordinates | undefined> {
  const key = addressKey(address);
  if (!key) return;
  const existing = resolved.get(key) ?? inFlight.get(key);
  if (existing) return existing;

  const query = demoLocations.get(key)?.officialAddress ?? address.trim();
  const request = searchAddress(query).then(point => {
    if (point) resolved.set(key, point);
    return point;
  }).catch(() => undefined).finally(() => inFlight.delete(key));
  inFlight.set(key, request);
  return request;
}
