import { headers } from "next/headers";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";

/** Bloc « connecté en tant que… » du bas de la barre latérale (composant serveur). */
export async function UserMenu() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  return (
    <div className="mb-1 flex flex-col gap-2 text-sm">
      <div>
        <div className="font-semibold">{session.user.name}</div>
        <div className="text-xs text-white/50">
          {session.user.role === "admin" ? "Administrateur" : "Joueur"}
        </div>
      </div>
      <SignOutButton />
    </div>
  );
}