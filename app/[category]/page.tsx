import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { Front } from "@/components/front/Front";
import { categoryBySlug, categories } from "@/lib/content";
import { shareCard } from "@/lib/share";

type Params = Promise<{ category: string }>;

export function generateStaticParams() {
  return categories.map((w) => ({ category: w.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { category } = await params;
  const w = categoryBySlug(category);
  if (!w) return {};
  return { title: w.label ?? w.name, description: w.headline, openGraph: shareCard(`/${category}`) };
}

/** A practice's front: the site's bar, its headline, then the rows that content/fronts.ts lists for it. */
export default async function CategoryPage({ params }: { params: Params }) {
  const { category } = await params;
  const w = categoryBySlug(category);
  if (!w) notFound();

  return (
    <>
      <Masthead />
      <main className="home h-wide front">
        <Front page={w.id} />
      </main>
      <Footer />
    </>
  );
}
