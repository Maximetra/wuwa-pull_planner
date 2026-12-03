"use client";

import type { BannerView, PlanState } from "@/lib/pulls/types";
import { Card } from "./fields";

const DAY_MS = 24 * 60 * 60 * 1000;

const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Europe/Paris" });

function BannerCard({
  banner,
  selected,
  hidden,
  now,
  onClick,
}: {
  banner: BannerView;
  selected: boolean;
  hidden: boolean;
  now: number;
  onClick: () => void;
}) {
  const current = Date.parse(banner.startsAt) <= now;
  const daysLeft = Math.max(0, Math.ceil((Date.parse(banner.endsAt) - now) / DAY_MS));

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative flex w-40 shrink-0 flex-col gap-2 rounded-xl border p-2 text-left transition-colors ${
        selected ? "border-red-600 bg-red-950/30" : "border-white/10 bg-[#1b1b1b] hover:bg-white/5"
      }`}
    >
      <div className="flex items-center justify-between gap-1 text-[11px] text-white/60">
        <span>
          v{banner.versionName} · moitié {banner.phase}
        </span>
        {current && <span className="rounded bg-green-700 px-1 text-white">En cours</span>}
      </div>

      <div className="relative">
        {hidden ? (
          <div className="grid aspect-square w-full place-items-center rounded-lg bg-black text-xs font-bold tracking-widest text-white/50">
            SPOILER
          </div>
        ) : (
          <>
            <img
              src={banner.character.image}
              alt={banner.character.name}
              className="aspect-square w-full rounded-lg bg-black/40 object-cover"
            />
            <img
              src={banner.weapon.image}
              alt={banner.weapon.name}
              title={banner.weapon.name}
              className="absolute bottom-1 right-1 size-10 rounded-md border border-white/20 bg-black/70 object-contain"
            />
          </>
        )}
        {banner.isRerun && (
          <span className="absolute left-1 top-1 rounded bg-sky-700 px-1 text-[10px] font-semibold">
            Rerun
          </span>
        )}
      </div>

      <div className="truncate text-sm font-semibold">{hidden ? "???" : banner.character.name}</div>
      <div className="text-[11px] text-white/50">
        {formatDay(banner.startsAt)} → {formatDay(banner.endsAt)} · fin dans {daysLeft} j
      </div>
    </button>
  );
}

export function Timeline({
  banners,
  plans,
  showSpoilers,
  nowIso,
  onToggle,
}: {
  banners: BannerView[];
  plans: Record<number, PlanState>;
  showSpoilers: boolean;
  nowIso: string;
  onToggle: (bannerId: number) => void;
}) {
  const now = Date.parse(nowIso);

  const groups: { key: string; banners: BannerView[] }[] = [];
  for (const banner of banners) {
    const key = `${banner.versionName}-${banner.phase}`;
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.banners.push(banner);
    else groups.push({ key, banners: [banner] });
  }

  return (
    <Card title="Bannières à venir">
      <p className="mb-3 text-xs text-white/50">
        Les dates sont estimées. Cliquez sur une bannière pour l&apos;ajouter à votre plan (ou la
        retirer) ; cliquer sur une bannière masquée la révèle.
      </p>
      {banners.length === 0 ? (
        <p className="text-sm text-white/50">
          Aucune bannière à venir. Un administrateur doit créer les versions et les bannières
          (Administration, Catalogue).
        </p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {groups.map((group) => (
            <div key={group.key} className="flex shrink-0 gap-3 rounded-xl border border-white/10 p-2">
              {group.banners.map((banner) => {
                const selected = Boolean(plans[banner.id]);
                const hidden = banner.isSpoiler && !showSpoilers && !selected;
                return (
                  <BannerCard
                    key={banner.id}
                    banner={banner}
                    selected={selected}
                    hidden={hidden}
                    now={now}
                    onClick={() => onToggle(banner.id)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
