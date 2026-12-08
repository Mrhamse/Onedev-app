import { useEffect, useState } from 'react';
import { readPositionEnabled, subscribePositionPreference } from '@onedev/shared/positionPreference';

// Vaktstatus fra feltappen, live.
//
// Feltappen lagrer vakta i nettleseren under samme nøkkel som oppdragene
// (se useFieldDemo.ts). Når feltappen vises under kontorwebbens adresse (/felt/)
// i samme nettleser, kan kontoret lese den. Da følger «Ansatte» og Lederinnsyn
// det den ansatte faktisk gjør i feltappen, i stedet for fast demodata.
//
// Kontoret leser vaktstatus og i tillegg om posisjon er slått av. Ingen koordinater.

const fieldKey = 'onedev-feltapp-v1';

export interface FieldShift {
  shift: 'working' | 'break' | 'off';
  positionEnabled: boolean;
}

function readShift(): FieldShift | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(fieldKey) ?? 'null');
    if (!data || typeof data !== 'object') return undefined; // feltappen er ikke brukt ennå
    const shift = typeof data.shiftStart !== 'number' ? 'off' : data.paused === true ? 'break' : 'working';
    return { shift, positionEnabled: readPositionEnabled() };
  } catch {
    return undefined; // ødelagte data: bruk demoplanen som før
  }
}

// enabled er true bare når kontorwebben er startet koblet til feltappen (FIELD_APP_PORT).
// Ellers returneres undefined, og kontorwebben viser demoplanen akkurat som før.
export function useFieldShift(enabled: boolean): FieldShift | undefined {
  const [shift, setShift] = useState<FieldShift | undefined>(() => enabled ? readShift() : undefined);

  useEffect(() => {
    if (!enabled) return;
    // storage-hendelsen kommer når feltappen (i en annen fane) lagrer, f.eks. «Start vakt» eller «Pause»
    function refresh(event: StorageEvent) {
      if (event.storageArea === localStorage && (event.key === null || event.key === fieldKey)) setShift(readShift());
    }
    window.addEventListener('storage', refresh);
    const unsubscribe = subscribePositionPreference(() => setShift(readShift()));
    setShift(readShift());
    return () => {
      unsubscribe();
      window.removeEventListener('storage', refresh);
    };
  }, [enabled]);

  return enabled ? shift : undefined;
}
