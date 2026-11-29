import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { icon } from "./icons";
import { NavSectionView } from "./nav-section";

/** Section « Administration » du menu : n'apparaît que pour les administrateurs. */
export async function AdminNav() {
  const session = await auth.api.getSession({ headers: await headers() });
  const isAdmin = (session?.user.role ?? "").split(",").includes("admin");
  if (!isAdmin) return null;

  return (
    <NavSectionView
      label="Administration"
      items={[
        {
          href: "/admin/joueurs",
          label: "Joueurs",
          icon: icon(
            "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
          ),
        },
        {
          href: "/admin/catalogue",
          label: "Catalogue",
          icon: icon(
            "M12 8c4.97 0 9-1.34 9-3s-4.03-3-9-3-9 1.34-9 3 4.03 3 9 3zM21 12c0 1.66-4 3-9 3s-9-1.34-9-3M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5",
          ),
        },
      ]}
    />
  );
}
