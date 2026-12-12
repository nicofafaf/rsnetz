import { cache } from "react";
import { prisma } from "./db";
import { defaultText } from "./content";

export const loadAllTexts = cache(async (): Promise<Record<string, string>> => {
  try {
    const rows = await prisma.contentText.findMany();
    const map: Record<string, string> = {};
    for (const row of rows) map[`${row.page}.${row.key}`] = row.value;
    return map;
  } catch {
    return {};
  }
});

export function makeT(all: Record<string, string>) {
  return (page: string, key: string): string => all[`${page}.${key}`] ?? defaultText(page, key);
}

export async function getText(page: string, key: string): Promise<string> {
  const all = await loadAllTexts();
  return all[`${page}.${key}`] ?? defaultText(page, key);
}
