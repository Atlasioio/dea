"use client";

import { useSearchParams } from "next/navigation";
import type { Guardian } from "@/lib/catalog";
import { Configurator } from "./Configurator";

// Reads ?form=… so links from the collection can preselect a form.
export function ConfiguratorFromUrl({ guardian }: { guardian: Guardian }) {
  const params = useSearchParams();
  const form = params.get("form") ?? undefined;
  return <Configurator key={`${guardian.slug}-${form ?? "default"}`} guardian={guardian} initialForm={form} />;
}
