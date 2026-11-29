"use client";

import { useState, useTransition } from "react";
import {
  createPlayer,
  deletePlayer,
  resetPlayerPassword,
  setPlayerRole,
  type ActionResult,
} from "@/app/(app)/admin/actions";
import type { PlayerRow } from "@/lib/admin/entities";
import { Modal, PrimaryButton, SecondaryButton } from "@/components/progression/modal";

type ModalState =
  | { type: "create" }
  | { type: "password"; player: PlayerRow }
  | { type: "delete"; player: PlayerRow }
  | null;

const inputClass = "w-full rounded-lg border border-white/20 bg-[#111] px-3 py-2 text-white";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="text-xs text-white/50">{hint}</span>}
    </label>
  );
}

export function PlayersAdmin({
  players,
  currentUserId,
}: {
  players: PlayerRow[];
  currentUserId: string;
}) {
  const [modal, setModal] = useState<ModalState>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Champs des formulaires
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [newPassword, setNewPassword] = useState("");

  const open = (state: ModalState) => {
    setError(null);
    setForm({ name: "", username: "", email: "", password: "" });
    setNewPassword("");
    setModal(state);
  };

  const run = (task: () => Promise<ActionResult>, closeAfter = true) => {
    setError(null);
    startTransition(async () => {
      const result = await task();
      if (result.ok) {
        if (closeAfter) setModal(null);
      } else {
        setError(result.error);
        if (!closeAfter) alert(result.error);
      }
    });
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 text-white md:p-8">
      <header className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <h1 className="text-2xl font-semibold">Joueurs</h1>
          <p className="text-sm opacity-70">
            L&apos;inscription est fermée : c&apos;est ici que vous créez les comptes de vos amis.
          </p>
        </div>
        <button
          type="button"
          onClick={() => open({ type: "create" })}
          className="rounded-lg bg-[#232323] px-3.5 py-2 hover:bg-white/10"
        >
          + Ajouter un joueur
        </button>
      </header>

      <div className="overflow-x-auto rounded-xl border-b-[3px] border-b-red-900 bg-[#232323]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-white/60">
            <tr>
              <th className="p-3 font-semibold">Nom</th>
              <th className="p-3 font-semibold">Pseudo</th>
              <th className="p-3 font-semibold">E-mail</th>
              <th className="p-3 font-semibold">Rôle</th>
              <th className="p-3 font-semibold">Créé le</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {players.map((player) => {
              const isSelf = player.id === currentUserId;
              const isAdmin = (player.role ?? "").split(",").includes("admin");
              return (
                <tr key={player.id} className="border-t border-white/10">
                  <td className="p-3">
                    {player.name}
                    {isSelf && <span className="ml-2 text-xs text-white/50">(vous)</span>}
                  </td>
                  <td className="p-3">{player.username ?? "—"}</td>
                  <td className="p-3 text-white/70">{player.email}</td>
                  <td className="p-3">{isAdmin ? "Administrateur" : "Joueur"}</td>
                  <td className="p-3 text-white/70">{player.createdAt}</td>
                  <td className="flex flex-wrap justify-end gap-2 p-3">
                    <button
                      type="button"
                      onClick={() => open({ type: "password", player })}
                      className="rounded border border-white/20 px-2.5 py-1 hover:bg-white/10"
                    >
                      Mot de passe
                    </button>
                    {!isSelf && (
                      <>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            run(() => setPlayerRole(player.id, isAdmin ? "user" : "admin"), false)
                          }
                          className="rounded border border-white/20 px-2.5 py-1 hover:bg-white/10 disabled:opacity-50"
                        >
                          {isAdmin ? "Retirer admin" : "Passer admin"}
                        </button>
                        <button
                          type="button"
                          onClick={() => open({ type: "delete", player })}
                          className="rounded border border-red-500/40 px-2.5 py-1 text-red-400 hover:bg-red-500/10"
                        >
                          Supprimer
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modal?.type === "create" && (
        <Modal
          title="Ajouter un joueur"
          onClose={() => setModal(null)}
          footer={
            <>
              <SecondaryButton onClick={() => setModal(null)}>Annuler</SecondaryButton>
              <PrimaryButton type="submit" form="create-player" disabled={pending}>
                {pending ? "Création…" : "Créer le compte"}
              </PrimaryButton>
            </>
          }
        >
          <form
            id="create-player"
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => createPlayer(form));
            }}
          >
            <Field label="Nom affiché">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                required
              />
            </Field>
            <Field label="Pseudo de connexion" hint="Lettres, chiffres et _ (3 à 30 caractères).">
              <input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                autoCapitalize="none"
                className={inputClass}
                required
              />
            </Field>
            <Field label="E-mail (facultatif)" hint="Inutile sans envoi de mails : une adresse interne est générée.">
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Mot de passe initial" hint="8 caractères minimum. Communiquez-le au joueur.">
              <input
                type="text"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="off"
                className={inputClass}
                required
              />
            </Field>
            {error && <p className="text-sm text-red-400">{error}</p>}
          </form>
        </Modal>
      )}

      {modal?.type === "password" && (
        <Modal
          title={`Nouveau mot de passe : ${modal.player.name}`}
          onClose={() => setModal(null)}
          footer={
            <>
              <SecondaryButton onClick={() => setModal(null)}>Annuler</SecondaryButton>
              <PrimaryButton type="submit" form="reset-password" disabled={pending}>
                {pending ? "Enregistrement…" : "Enregistrer"}
              </PrimaryButton>
            </>
          }
        >
          <form
            id="reset-password"
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => resetPlayerPassword(modal.player.id, newPassword));
            }}
          >
            <Field label="Nouveau mot de passe" hint="8 caractères minimum.">
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="off"
                className={inputClass}
                required
              />
            </Field>
            {error && <p className="text-sm text-red-400">{error}</p>}
          </form>
        </Modal>
      )}

      {modal?.type === "delete" && (
        <Modal
          title="Supprimer le joueur"
          onClose={() => setModal(null)}
          footer={
            <>
              <SecondaryButton onClick={() => setModal(null)}>Annuler</SecondaryButton>
              <PrimaryButton danger disabled={pending} onClick={() => run(() => deletePlayer(modal.player.id))}>
                {pending ? "Suppression…" : "Supprimer"}
              </PrimaryButton>
            </>
          }
        >
          <div className="flex flex-col gap-3 text-center">
            <p>
              Supprimer le compte de <strong>{modal.player.name}</strong> ?
            </p>
            <p className="text-sm text-amber-300">
              Sa progression (inventaires, personnages et armes suivis) sera définitivement effacée.
            </p>
            {error && <p className="text-sm text-red-400">{error}</p>}
          </div>
        </Modal>
      )}
    </div>
  );
}
