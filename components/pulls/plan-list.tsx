"use client";

import type { EntryResult } from "@/lib/pulls/engine";
import { WAVEBAND_COST } from "@/lib/pulls/rules";
import type { BannerView, PlanState } from "@/lib/pulls/types";
import { Card, NumberField, SelectField } from "./fields";

export interface PlanItem {
  banner: BannerView;
  plan: PlanState;
  result: EntryResult | undefined;
}

const fmt = (n: number) => n.toLocaleString("fr-FR");

const copyOptions = (max: number) =>
  Array.from({ length: max + 1 }, (_, i) => ({ value: i, label: String(i) }));
const CHARACTER_COPIES = copyOptions(7);
const WEAPON_COPIES = copyOptions(5);

const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  });

function Panel({ title, tone, children }: { title: string; tone?: "good"; children: React.ReactNode }) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-lg border p-3 text-sm ${
        tone === "good" ? "border-green-700 bg-green-950/30" : "border-white/10 bg-black/20"
      }`}
    >
      <div className="text-center text-[11px] font-bold uppercase tracking-widest text-white/50">
        {title}
      </div>
      {children}
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-white/60">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

export function PlanList({
  items,
  onChange,
  onRemove,
}: {
  items: PlanItem[];
  onChange: (bannerId: number, patch: Partial<PlanState>) => void;
  onRemove: (bannerId: number) => void;
}) {
  return (
    <Card title={`Plan de tirages (${items.length})`}>
      {items.length === 0 ? (
        <p className="text-sm text-white/50">
          Cliquez sur des bannières ci-dessus pour construire votre plan : vous verrez ici ce qu&apos;il
          faut pour chacune, et ce qu&apos;il vous manquerait.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map(({ banner, plan, result }, index) => (
            <article key={banner.id} className="rounded-xl border border-white/10 bg-[#1b1b1b] p-3">
              <header className="flex items-center gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-black/40 text-xs">
                  {index + 1}
                </span>
                <img
                  src={banner.character.image}
                  alt=""
                  className="size-10 shrink-0 rounded-full bg-black/40 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">
                    {banner.character.name}
                    {banner.isRerun && (
                      <span className="ml-2 rounded bg-sky-700 px-1 text-[10px] font-semibold">Rerun</span>
                    )}
                  </div>
                  <div className="text-xs text-white/50">
                    v{banner.versionName} · moitié {banner.phase} · fin le {formatDay(banner.endsAt)}
                  </div>
                </div>
                <img
                  src={banner.weapon.image}
                  alt={banner.weapon.name}
                  title={banner.weapon.name}
                  className="size-9 shrink-0 rounded-md border border-white/15 bg-black/40 object-contain"
                />
                <button
                  type="button"
                  aria-label="Retirer du plan"
                  onClick={() => onRemove(banner.id)}
                  className="rounded px-2 py-1 text-white/60 hover:bg-white/10 hover:text-white"
                >
                  ✕
                </button>
              </header>

              <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                <SelectField
                  label="Personnage : possédés"
                  value={plan.characterOwned}
                  options={CHARACTER_COPIES}
                  onChange={(v) => onChange(banner.id, { characterOwned: v })}
                />
                <SelectField
                  label="Personnage : visés"
                  value={plan.characterTarget}
                  options={CHARACTER_COPIES}
                  onChange={(v) => onChange(banner.id, { characterTarget: v })}
                />
                <SelectField
                  label="Arme : possédées"
                  value={plan.weaponOwned}
                  options={WEAPON_COPIES}
                  onChange={(v) => onChange(banner.id, { weaponOwned: v })}
                />
                <SelectField
                  label="Arme : visées"
                  value={plan.weaponTarget}
                  options={WEAPON_COPIES}
                  onChange={(v) => onChange(banner.id, { weaponTarget: v })}
                />
              </div>

              <div className="mt-3">
                <div className="mb-1 text-xs text-white/50">
                  Achats supplémentaires pendant cette bannière
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <NumberField
                    label="Lunite"
                    value={plan.extraLunite}
                    onChange={(v) => onChange(banner.id, { extraLunite: v })}
                  />
                  <NumberField
                    label="Radiant Tides"
                    value={plan.extraRadiantTide}
                    onChange={(v) => onChange(banner.id, { extraRadiantTide: v })}
                  />
                  <NumberField
                    label="Forging Tides"
                    value={plan.extraForgingTide}
                    onChange={(v) => onChange(banner.id, { extraForgingTide: v })}
                  />
                </div>
              </div>

              {result && (
                <>
                  <div className="mt-4 grid gap-2 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
                    <Panel title="Disponible">
                      <Line label="Astrite" value={fmt(result.before.astrite)} />
                      <Line label="Radiant Tides" value={fmt(result.before.radiantTide)} />
                      <Line label="Forging Tides" value={fmt(result.before.forgingTide)} />
                      <Line label="Afterglow Coral" value={fmt(result.before.coral)} />
                    </Panel>
                    <div className="self-center text-center text-white/40">−</div>
                    <Panel title="Requis">
                      <Line
                        label={`Personnage (${result.characterCopies} ex.)`}
                        value={`${fmt(result.characterPulls)} tirages`}
                      />
                      <Line
                        label={`Arme (${result.weaponCopies} ex.)`}
                        value={`${fmt(result.weaponPulls)} tirages`}
                      />
                      {result.wavebandUsed && (
                        <Line label="Doublon au corail" value={`${WAVEBAND_COST} Coraux`} />
                      )}
                    </Panel>
                    <div className="self-center text-center text-white/40">=</div>
                    <Panel title="Après" tone={result.funded ? "good" : undefined}>
                      {result.funded ? (
                        <>
                          <Line label="Astrite" value={fmt(result.after.astrite)} />
                          <Line label="Radiant Tides" value={fmt(result.after.radiantTide)} />
                          <Line label="Forging Tides" value={fmt(result.after.forgingTide)} />
                          <Line label="Afterglow Coral" value={fmt(result.after.coral)} />
                        </>
                      ) : (
                        <p className="text-center text-white/50">Non dépensé</p>
                      )}
                    </Panel>
                  </div>

                  {result.characterPulls + result.weaponPulls === 0 && result.funded ? (
                    <p className="mt-3 rounded-lg bg-black/20 p-2 text-sm text-white/60">
                      Rien à tirer pour cette bannière avec ces réglages.
                    </p>
                  ) : result.funded ? (
                    <p className="mt-3 rounded-lg border border-green-700 bg-green-950/30 p-2 text-sm text-green-300">
                      Financé : vous avez assez de ressources pour cette bannière.
                    </p>
                  ) : (
                    <p className="mt-3 rounded-lg border border-red-700 bg-red-950/30 p-2 text-sm text-red-300">
                      Il vous manquera <strong>{fmt(result.missingAstrite)} Astrite</strong> (environ{" "}
                      {fmt(result.missingPulls)} tirages) à la fin de cette bannière. Elle n&apos;est pas
                      déduite de vos ressources pour les bannières suivantes.
                    </p>
                  )}
                </>
              )}
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}
