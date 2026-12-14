import { redirect } from "next/navigation";

/**
 * Connecteurs masqués pour la démo / mise en service :
 * l’UI n’est plus exposée tant que les intégrations éditeurs ne sont pas prêtes.
 */
export default function ProConnectorsPage() {
  redirect("/pro/missions");
}
