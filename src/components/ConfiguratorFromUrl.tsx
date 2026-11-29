"use client";

import { useSearchParams } from "next/navigation";
import type { Emblem } from "@/lib/catalog";
import { Configurator } from "./Configurator";

// Reads ?form=… so links from the collection can preselect a form.
export function ConfiguratorFromUrl({ emblem }: { emblem: Emblem }) {
  const params = useSearchParams();
  const form = params.get("form") ?? undefined;
  return <Configurator key={`${emblem.slug}-${form ?? "default"}`} emblem={emblem} initialForm={form} />;
}
