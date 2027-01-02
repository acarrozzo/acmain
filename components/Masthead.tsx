import { person } from "@/content/person";
import { headerLinks, paletteItems } from "@/lib/nav";
import { Header, type HeaderWhere } from "./home/Header";

/**
 * The site's header on every page, on the fronts' wide measure.
 * A case study passes `where`, so the slim bar can name the page. `h-mast` lifts this layer above the
 * page's content, which comes later in the document and would otherwise cover the bar.
 */
export function Masthead({ where }: { where?: HeaderWhere }) {
  return (
    <div className="home h-top h-mast h-wide">
      <Header name={person.name} links={headerLinks} palette={paletteItems} where={where} />
    </div>
  );
}
