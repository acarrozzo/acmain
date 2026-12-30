import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { Front } from "@/components/front/Front";

/** The home page: the site's bar, then the rows that content/fronts.ts lists under `home`. */
export default function Home() {
  return (
    <>
      <Masthead />
      <main className="home h-wide front">
        <Front page="home" />
      </main>
      <Footer />
    </>
  );
}
