export const positionPreferenceKey = 'onedev-feltapp-position-enabled';

let sessionPreference = true;

export function readPositionEnabled() {
  try {
    return localStorage.getItem(positionPreferenceKey) !== 'false';
  } catch {
    return sessionPreference;
  }
}

export function setPositionEnabled(enabled: boolean) {
  sessionPreference = enabled;
  try {
    localStorage.setItem(positionPreferenceKey, String(enabled));
  } catch {
    // Valget gjelder fortsatt i denne økta hvis nettleseren blokkerer lagring.
  }
  window.dispatchEvent(new Event(positionPreferenceKey));
}

export function subscribePositionPreference(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.storageArea === localStorage && (event.key === positionPreferenceKey || event.key === null)) onChange();
  }

  window.addEventListener(positionPreferenceKey, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(positionPreferenceKey, onChange);
    window.removeEventListener('storage', onStorage);
  };
}
