import type { Metadata } from "next";
import { site } from "@/content/site";

/** The site's own share image, `app/opengraph-image.png`. */
const DEFAULT_IMAGE = { url: "/opengraph-image.png", width: 1200, height: 630, alt: `${site.title}. ${site.tagline}` };

/**
 * The share-card tags for one page: its own address, and its own image or the
 * site's. A page's `openGraph` replaces the layout's whole object, so each
 * page states all of it here. The card's title and description come from the
 * page's `title` and `description`.
 */
export function shareCard(path: string, image?: string): NonNullable<Metadata["openGraph"]> {
  return { type: "website", siteName: site.title, url: path, images: [image ?? DEFAULT_IMAGE] };
}
