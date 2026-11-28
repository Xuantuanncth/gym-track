import { HISTORICAL_MUSCLE_GROUPS, type WorkoutEntry } from '@/data/gym-storage';

export type WorkoutBackup = {
  format: 'gym-track-backup';
  version: 1;
  exportedAt: string;
  entries: WorkoutEntry[];
};

export type WorkoutImportPlan = {
  entriesToAdd: WorkoutEntry[];
  alreadyPresentCount: number;
};

export function createWorkoutBackup(entries: WorkoutEntry[]): WorkoutBackup {
  return {
    format: 'gym-track-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    entries,
  };
}

export function parseWorkoutBackup(serialized: string): WorkoutEntry[] {
  let value: unknown;
  try {
    value = JSON.parse(serialized);
  } catch {
    throw new Error('Backup file is not valid JSON.');
  }

  if (!isRecord(value) || value.format !== 'gym-track-backup') {
    throw new Error('This is not a Gym Track backup file.');
  }
  if (value.version !== 1) {
    throw new Error('This Gym Track backup version is not supported.');
  }
  if (!isIsoDateTime(value.exportedAt) || !Array.isArray(value.entries)) {
    throw new Error('Backup file is missing required data.');
  }

  const ids = new Set<string>();
  const entries = value.entries.map((entry, index) => {
    if (!isWorkoutEntry(entry)) {
      throw new Error(`Backup entry ${index + 1} is invalid.`);
    }
    if (ids.has(entry.id)) {
      throw new Error(`Backup contains duplicate entry ID "${entry.id}".`);
    }
    ids.add(entry.id);
    return entry;
  });

  return entries;
}

export function planWorkoutImport(
  existingEntries: WorkoutEntry[],
  importedEntries: WorkoutEntry[],
): WorkoutImportPlan {
  const existingById = new Map(existingEntries.map((entry) => [entry.id, entry]));
  const entriesToAdd: WorkoutEntry[] = [];
  const importedIds = new Set<string>();
  let alreadyPresentCount = 0;

  for (const entry of importedEntries) {
    if (importedIds.has(entry.id)) {
      throw new Error(`Backup contains duplicate entry ID "${entry.id}".`);
    }
    importedIds.add(entry.id);
    const existing = existingById.get(entry.id);
    if (!existing) {
      entriesToAdd.push(entry);
    } else if (areEntriesEqual(existing, entry)) {
      alreadyPresentCount += 1;
    } else {
      throw new Error(`Entry ID "${entry.id}" already exists with different data.`);
    }
  }

  return { entriesToAdd, alreadyPresentCount };
}

function isWorkoutEntry(value: unknown): value is WorkoutEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    isValidDate(value.date) &&
    typeof value.muscleId === 'string' &&
    HISTORICAL_MUSCLE_GROUPS.some((muscle) => muscle.id === value.muscleId) &&
    typeof value.reps === 'number' &&
    Number.isInteger(value.reps) &&
    value.reps >= 1 &&
    value.reps <= 999 &&
    isIsoDateTime(value.createdAt)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isIsoDateTime(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = value.match(
    /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-](\d{2}):(\d{2}))$/,
  );
  if (!match || !isValidDate(match[1])) return false;

  const hours = Number(match[2]);
  const minutes = Number(match[3]);
  const seconds = Number(match[4]);
  const offsetHours = match[6] ? Number(match[6]) : 0;
  const offsetMinutes = match[7] ? Number(match[7]) : 0;
  return (
    hours <= 23 &&
    minutes <= 59 &&
    seconds <= 59 &&
    offsetHours <= 23 &&
    offsetMinutes <= 59 &&
    Number.isFinite(Date.parse(value))
  );
}

function areEntriesEqual(left: WorkoutEntry, right: WorkoutEntry) {
  return (
    left.id === right.id &&
    left.date === right.date &&
    left.muscleId === right.muscleId &&
    left.reps === right.reps &&
    left.createdAt === right.createdAt
  );
}
