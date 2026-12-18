import type { Metadata } from "next";
import { CollectionPageClient } from "./CollectionPageClient";

export const metadata: Metadata = {
  title: "La meva col·lecció",
  description: "Gestiona la teva col·lecció personal de videojocs a GameVault.",
};

export default function CollectionPage() {
  return <CollectionPageClient />;
}
