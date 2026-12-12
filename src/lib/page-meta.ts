import type { Metadata } from "next";
import { getText } from "./texts";

export async function pageMetadata(page: string, path: string): Promise<Metadata> {
  const [title, description] = await Promise.all([
    getText(page, "meta.title"),
    getText(page, "meta.description"),
  ]);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
    twitter: { title, description },
  };
}
