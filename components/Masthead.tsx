import { person } from "@/content/person";
import { headerLinks, paletteItems } from "@/lib/nav";
import { Header, type HeaderWhere } from "./home/Header";
import { Forest } from "./home/Blocks";

/**
 * The site's header on every page but the home, which composes its own. The forest sits behind it.
 * A case study passes `where`, so the slim bar can name the page. `h-mast` lifts this layer above the
 * page's content, which comes later in the document and would otherwise cover the bar.
 */
export function Masthead({ where }: { where?: HeaderWhere }) {
  return (
    <>
      <Forest />
      <div className="home h-top h-mast">
        <Header name={person.name} links={headerLinks} palette={paletteItems} where={where} />
      </div>
    </>
  );
}
