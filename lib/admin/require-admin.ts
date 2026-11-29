import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";

const isAdmin = (role: string | null | undefined) =>
  (role ?? "").split(",").map((r) => r.trim()).includes("admin");

/** Pour les pages : redirige vers la connexion, ou affiche une 404 si l'utilisateur n'est pas admin. */
export async function requireAdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (!isAdmin(session.user.role)) notFound();
  return session;
}

/** Pour les server actions (qui sont des points d'entrée publics) : lève une erreur si non admin. */
export async function requireAdminAction() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !isAdmin(session.user.role)) throw new Error("Action réservée aux administrateurs.");
  return session;
}
