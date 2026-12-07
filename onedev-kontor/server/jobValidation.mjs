const statuses = ['planned', 'in_progress', 'completed'];

export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function validateJobUpdate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new Error('Send oppdateringen som et JSON-objekt.');
  }

  const allowed = ['status', 'fieldNote', 'followUp', 'regSeconds', 'photos', 'acknowledge'];
  const keys = Object.keys(body);
  if (keys.length === 0 || keys.some(key => !allowed.includes(key))) {
    throw new Error('Oppdater status, feltnotat, oppfølging, registreringstid, bilder eller håndtering.');
  }

  if ('acknowledge' in body) {
    const receipt = body.acknowledge;
    if (keys.length !== 1 || typeof receipt?.late !== 'boolean' || typeof receipt.followUp !== 'boolean' ||
        (!receipt.late && !receipt.followUp) ||
        (receipt.expectedUpdatedAt !== null && typeof receipt.expectedUpdatedAt !== 'string')) {
      throw new Error('Håndtering trenger et varsel og tidspunktet for siste oppdatering.');
    }
    const { late, followUp, expectedUpdatedAt } = receipt;
    return { acknowledge: { late, followUp, expectedUpdatedAt } };
  }

  const changes = {};
  if ('status' in body) {
    if (!statuses.includes(body.status)) throw new Error('Ukjent oppdragsstatus.');
    changes.status = body.status;
  }
  if ('fieldNote' in body) {
    if (body.fieldNote !== null && (typeof body.fieldNote !== 'string' || body.fieldNote.length > 2000)) {
      throw new Error('Feltnotatet må være tekst på maks 2000 tegn.');
    }
    changes.fieldNote = body.fieldNote?.trim() || null;
  }
  if ('followUp' in body) {
    const plan = body.followUp;
    if (plan === null) {
      changes.followUp = null;
    } else {
      if (typeof plan?.action !== 'string' || !plan.action.trim() || plan.action.length > 200) {
        throw new Error('Oppfølging trenger en handling på maks 200 tegn.');
      }
      if (plan.dueDate != null && !isValidDate(plan.dueDate)) {
        throw new Error('Bruk en gyldig dato (YYYY-MM-DD) for fristen.');
      }
      changes.followUp = { action: plan.action.trim(), dueDate: plan.dueDate ?? null };
    }
  }
  for (const field of ['regSeconds', 'photos']) {
    if (!(field in body)) continue;
    const value = body[field];
    if (value !== null && (!Number.isSafeInteger(value) || value < 0)) {
      throw new Error('Registreringstid og antall bilder må være heltall fra 0 og oppover, eller null.');
    }
    changes[field] = value;
  }
  return changes;
}
