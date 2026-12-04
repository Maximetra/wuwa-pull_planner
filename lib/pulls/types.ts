import type { ExtraIncomeFrequency, ExtraIncomeType, PlannerSettings } from "./engine";

/** Réglages complets d'un joueur : ceux du moteur + les préférences d'affichage. */
export type SettingsState = PlannerSettings & {
  lustrousTide: number;
  showSpoilers: boolean;
  includeReruns: boolean;
};

export const DEFAULT_SETTINGS: SettingsState = {
  astrite: 0,
  lunite: 0,
  radiantTide: 0,
  lustrousTide: 0,
  forgingTide: 0,
  afterglowCoral: 0,
  characterPity: 0,
  characterGuaranteed: false,
  weaponPity: 0,
  dailyAstrite: 60,
  versionAstrite: 11500,
  subscriptionEnabled: false,
  subscriptionAstrite: 90,
  convertCoralToTides: false,
  convertCoralToWaveband: false,
  scenario: "AVERAGE",
  showSpoilers: false,
  includeReruns: true,
};

export interface ExtraIncomeState {
  /** Clé React stable côté navigateur. */
  key: string;
  type: ExtraIncomeType;
  amount: number;
  frequency: ExtraIncomeFrequency;
  /** Pour « une fois » : jour AAAA-MM-JJ (5 h, heure de Paris). */
  onceOn: string | null;
}

export interface PlanState {
  characterOwned: number;
  characterTarget: number;
  weaponOwned: number;
  weaponTarget: number;
  extraLunite: number;
  extraRadiantTide: number;
  extraForgingTide: number;
}

export const DEFAULT_PLAN: PlanState = {
  characterOwned: 0,
  characterTarget: 1,
  weaponOwned: 0,
  weaponTarget: 0,
  extraLunite: 0,
  extraRadiantTide: 0,
  extraForgingTide: 0,
};

export interface BannerView {
  id: number;
  versionName: string;
  phase: number;
  /** Instants ISO (UTC). */
  startsAt: string;
  endsAt: string;
  isRerun: boolean;
  /** Nouveau personnage dont la bannière n'a pas encore commencé. */
  isSpoiler: boolean;
  character: { id: number; name: string; image: string };
  weapon: { id: number; name: string; image: string };
}

export interface PlannerData {
  nowIso: string;
  settings: SettingsState;
  extraIncomes: ExtraIncomeState[];
  banners: BannerView[];
  plans: Record<number, PlanState>;
  /** Démarrages de version à venir (ISO) : 75 % du revenu de version. */
  versionStarts: string[];
  /** Débuts de seconde phase à venir (ISO) : 25 % restants. */
  versionPhase2Starts: string[];
}
