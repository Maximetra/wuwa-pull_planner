"use client";

import { useMemo, useState } from "react";
import { saveExtraIncomes, savePlans, saveSettings } from "@/app/(app)/tirages/actions";
import {
  equivalent,
  simulate,
  type ExtraIncome,
  type PlanEntry,
} from "@/lib/pulls/engine";
import type { Scenario } from "@/lib/pulls/rules";
import { parisToUtc, parseYmd } from "@/lib/pulls/schedule";
import {
  DEFAULT_PLAN,
  type ExtraIncomeState,
  type PlannerData,
  type PlanState,
  type SettingsState,
} from "@/lib/pulls/types";
import { BalanceChart, type ChartMarker } from "./balance-chart";
import { Card, CheckField, SelectField } from "./fields";
import { PlanList, type PlanItem } from "./plan-list";
import { AssetsCard, ExtraIncomeCard, IncomeCard, PityCard } from "./settings-cards";
import { Timeline } from "./timeline";
import { useAutoSave, type SaveStatus } from "./use-auto-save";

const DAY_MS = 24 * 60 * 60 * 1000;

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: "BEST", label: "Meilleur (80 tirages par exemplaire)" },
  { value: "AVERAGE", label: "Moyen (statistique)" },
  { value: "WORST", label: "Pire (160 tirages par exemplaire)" },
];

const toEngineIncome = (income: ExtraIncomeState): ExtraIncome => ({
  type: income.type,
  amount: income.amount,
  frequency: income.frequency,
  onceAt: income.onceOn ? parisToUtc(parseYmd(income.onceOn), 5) : null,
});

function GuideCard() {
  return (
    <details className="rounded-xl border-b-[3px] border-b-red-900 bg-[#232323] px-4 py-3">
      <summary className="cursor-pointer select-none text-sm font-bold">
        Critères du calculateur et guide
      </summary>
      <div className="mt-3 flex flex-col gap-3 text-sm text-white/80">
        <div>
          <h3 className="font-semibold text-red-300">1. Monnaies</h3>
          <p>
            1 Radiant Tide (personnage) ou Forging Tide (arme) vaut 160 Astrite ; 1 Lunite = 1 Astrite ;
            8 Afterglow Coral = 1 Tide (si l&apos;option est cochée). Les Tides en stock sont utilisées en
            premier, puis les Coraux, puis l&apos;Astrite.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-red-300">2. Personnage</h3>
          <p>
            Un 5★ est garanti au plus tard au 80e tirage, avec un 50/50 : si on le perd, le suivant est
            garanti. La pitié se transmet d&apos;une bannière de personnage à l&apos;autre. Meilleur
            scénario : 80 tirages par exemplaire ; pire : 160 (80 si la garantie est déjà acquise) ;
            moyen : espérance d&apos;un modèle de pitié (environ 80 tirages).
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-red-300">3. Arme</h3>
          <p>L&apos;arme à l&apos;affiche est toujours garantie : 80 tirages au maximum, pitié séparée.</p>
        </div>
        <div>
          <h3 className="font-semibold text-red-300">4. Calendrier et revenus</h3>
          <p>
            Heure de Paris. Une version dure 42 jours : mise à jour à 5 h, seconde moitié à 10 h (la
            première bannière se termine alors), fin de version à 23 h. Les tirages sont dépensés à la fin
            de chaque bannière. Les quotidiennes arrivent chaque jour à 5 h ; le revenu de version : 75 % 
            au démarrage de la version, 25 % au début de la seconde moitié ; l&apos;abonnement ajoute ses
            Astrite chaque jour. Une bannière non financée n&apos;est pas déduite : le manque est indiqué.
          </p>
        </div>
        <p className="text-xs text-white/50">
          Outil indicatif : les probabilités et les revenus réels peuvent différer.
        </p>
      </div>
    </details>
  );
}

function statusLabel(status: SaveStatus): string {
  if (status === "saving") return "Enregistrement…";
  if (status === "saved") return "Enregistré";
  if (status === "error") return "Erreur d'enregistrement";
  return "";
}

export function PlannerView({ data }: { data: PlannerData }) {
  const [settings, setSettings] = useState<SettingsState>(data.settings);
  const [extraIncomes, setExtraIncomes] = useState<ExtraIncomeState[]>(data.extraIncomes);
  const [plans, setPlans] = useState<Record<number, PlanState>>(data.plans);

  const settingsStatus = useAutoSave(settings, saveSettings);
  const incomesStatus = useAutoSave(extraIncomes, saveExtraIncomes);
  const plansStatus = useAutoSave(plans, savePlans);
  const statuses = [settingsStatus, incomesStatus, plansStatus];
  const status: SaveStatus = statuses.includes("error")
    ? "error"
    : statuses.includes("saving")
      ? "saving"
      : statuses.includes("saved")
        ? "saved"
        : "idle";

  const patchSettings = (patch: Partial<SettingsState>) => setSettings((s) => ({ ...s, ...patch }));
  const updatePlan = (id: number, patch: Partial<PlanState>) =>
    setPlans((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id], ...patch } } : prev));
  const toggleBanner = (id: number) =>
    setPlans((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = { ...DEFAULT_PLAN };
      return next;
    });

  const now = useMemo(() => new Date(data.nowIso), [data.nowIso]);

  const visible = useMemo(
    () => data.banners.filter((b) => settings.includeReruns || !b.isRerun),
    [data.banners, settings.includeReruns],
  );

  const horizon = useMemo(
    () =>
      visible.length > 0
        ? new Date(Math.max(...visible.map((b) => Date.parse(b.endsAt))))
        : new Date(now.getTime() + 42 * DAY_MS),
    [visible, now],
  );

  const simulation = useMemo(() => {
    const entries: PlanEntry[] = visible
      .filter((b) => plans[b.id])
      .map((b) => ({ bannerId: b.id, at: new Date(b.endsAt), ...plans[b.id] }));

    return simulate({
      now,
      settings,
      extraIncomes: extraIncomes.map(toEngineIncome),
      versionStarts: data.versionStarts.map((s) => new Date(s)),
      versionPhase2Starts: data.versionPhase2Starts.map((s) => new Date(s)),
      entries,
      horizon,
    });
  }, [now, settings, extraIncomes, plans, visible, horizon, data.versionStarts, data.versionPhase2Starts]);

  const bannerById = useMemo(() => new Map(data.banners.map((b) => [b.id, b])), [data.banners]);
  const resultById = useMemo(
    () => new Map(simulation.entries.map((r) => [r.bannerId, r])),
    [simulation],
  );

  const planItems: PlanItem[] = visible
    .filter((b) => plans[b.id])
    .map((banner) => ({ banner, plan: plans[banner.id], result: resultById.get(banner.id) }));

  const markers: ChartMarker[] = simulation.entries.flatMap((r) => {
    const banner = bannerById.get(r.bannerId);
    if (!banner) return [];
    return [
      {
        t: r.at.getTime(),
        value: equivalent(r.after, settings.convertCoralToTides),
        image: banner.character.image,
        label: banner.character.name,
      },
    ];
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-4 text-white md:p-8">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold">Planificateur de tirages</h1>
            <p className="text-sm opacity-70">
              Calculez les ressources nécessaires pour tirer vos personnages et armes cibles selon le
              calendrier prévu.
            </p>
          </div>
          <span
            className={`text-xs ${status === "error" ? "text-red-400" : "text-white/50"}`}
            aria-live="polite"
          >
            {statusLabel(status)}
          </span>
        </div>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <SelectField
            label="Scénario"
            value={settings.scenario}
            options={SCENARIOS}
            onChange={(scenario) => patchSettings({ scenario })}
          />
          <CheckField
            label="Afficher les spoilers"
            checked={settings.showSpoilers}
            onChange={(showSpoilers) => patchSettings({ showSpoilers })}
          />
          <CheckField
            label="Inclure les reruns"
            checked={settings.includeReruns}
            onChange={(includeReruns) => patchSettings({ includeReruns })}
          />
        </div>
      </header>

      <GuideCard />

      <div className="grid gap-5 md:grid-cols-2">
        <AssetsCard settings={settings} onChange={patchSettings} />
        <PityCard settings={settings} onChange={patchSettings} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <IncomeCard settings={settings} onChange={patchSettings} />
        <ExtraIncomeCard incomes={extraIncomes} onChange={setExtraIncomes} />
      </div>

      <Timeline
        banners={visible}
        plans={plans}
        showSpoilers={settings.showSpoilers}
        nowIso={data.nowIso}
        onToggle={toggleBanner}
      />

      <Card title="Évolution des ressources">
        <BalanceChart points={simulation.points} markers={markers} />
      </Card>

      <PlanList items={planItems} onChange={updatePlan} onRemove={toggleBanner} />
    </div>
  );
}
