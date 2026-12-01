/**
 * Calendrier des versions (heure de Paris).
 * Une version dure 42 jours : mise à jour à 5 h, seconde moitié 21 jours plus tard à 10 h
 * (la bannière de la première moitié se termine donc à 10 h), fin de version à 23 h
 * (maintenance), puis la version suivante démarre le lendemain à 5 h.
 */

export const TIME_ZONE = "Europe/Paris";
export const RESET_HOUR = 5; // mise à jour de version et réinitialisation quotidienne
export const PHASE_SWITCH_HOUR = 10;
export const MAINTENANCE_HOUR = 23;
export const PHASE_LENGTH_DAYS = 21;
export const VERSION_LENGTH_DAYS = 42;

export interface Ymd {
  y: number;
  m: number;
  d: number;
}

export function parseYmd(value: string): Ymd {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) throw new Error(`Date invalide : ${value}`);
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

export function addDays(date: Ymd, days: number): Ymd {
  const moved = new Date(Date.UTC(date.y, date.m - 1, date.d + days));
  return { y: moved.getUTCFullYear(), m: moved.getUTCMonth() + 1, d: moved.getUTCDate() };
}

/** 0 = dimanche … 6 = samedi. */
export function weekday(date: Ymd): number {
  return new Date(Date.UTC(date.y, date.m - 1, date.d)).getUTCDay();
}

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function partsOf(date: Date) {
  const parts: Record<string, number> = {};
  for (const p of formatter.formatToParts(date)) {
    if (p.type !== "literal") parts[p.type] = Number(p.value);
  }
  return parts;
}

/** Décalage de Paris par rapport à UTC (en ms) à un instant donné. */
function offsetMs(utcMs: number): number {
  const p = partsOf(new Date(utcMs));
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** Convertit une date et une heure « à Paris » en instant UTC (gère l'heure d'été). */
export function parisToUtc(date: Ymd, hour = 0, minute = 0): Date {
  const guess = Date.UTC(date.y, date.m - 1, date.d, hour, minute);
  let result = guess - offsetMs(guess);
  result = guess - offsetMs(result);
  return new Date(result);
}

/** Date civile à Paris d'un instant. */
export function toParisYmd(date: Date): Ymd {
  const p = partsOf(date);
  return { y: p.year, m: p.month, d: p.day };
}

export interface VersionWindow {
  start: Date;
  phase1End: Date;
  phase2Start: Date;
  phase2End: Date;
  nextStart: Date;
}

/** Fenêtres d'une version à partir de son jour de démarrage (AAAA-MM-JJ, heure de Paris). */
export function versionWindow(startsOn: string): VersionWindow {
  const day = parseYmd(startsOn);
  const switchDay = addDays(day, PHASE_LENGTH_DAYS);
  return {
    start: parisToUtc(day, RESET_HOUR),
    phase1End: parisToUtc(switchDay, PHASE_SWITCH_HOUR),
    phase2Start: parisToUtc(switchDay, PHASE_SWITCH_HOUR),
    phase2End: parisToUtc(addDays(day, VERSION_LENGTH_DAYS - 1), MAINTENANCE_HOUR),
    nextStart: parisToUtc(addDays(day, VERSION_LENGTH_DAYS), RESET_HOUR),
  };
}

/** Début et fin de la bannière d'une moitié de version (phase 1 ou 2). */
export function bannerWindow(startsOn: string, phase: number): { startsAt: Date; endsAt: Date } {
  const w = versionWindow(startsOn);
  return phase === 1
    ? { startsAt: w.start, endsAt: w.phase1End }
    : { startsAt: w.phase2Start, endsAt: w.phase2End };
}

/** Instants de 5 h (Paris) strictement après `from` et au plus tard à `to`, filtrés par `keep`. */
function resets(from: Date, to: Date, keep: (day: Ymd) => boolean): Date[] {
  const out: Date[] = [];
  const first = addDays(toParisYmd(from), -1);
  const last = addDays(toParisYmd(to), 1);
  for (let day = first; ; day = addDays(day, 1)) {
    const key = day.y * 10000 + day.m * 100 + day.d;
    const stop = last.y * 10000 + last.m * 100 + last.d;
    if (key > stop) break;
    if (!keep(day)) continue;
    const at = parisToUtc(day, RESET_HOUR);
    if (at > from && at <= to) out.push(at);
  }
  return out;
}

export const dailyResets = (from: Date, to: Date) => resets(from, to, () => true);
export const weeklyResets = (from: Date, to: Date) => resets(from, to, (d) => weekday(d) === 1);
export const monthlyResets = (from: Date, to: Date) => resets(from, to, (d) => d.d === 1);
