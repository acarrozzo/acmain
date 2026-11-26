import { DARK_KEY, LIGHT_KEY, MODE_KEY, THEMES, isHouseTheme } from "@/lib/themes";

/**
 * Runs before paint to set the theme, preventing a flash of the wrong one.
 * Dark is the default; a saved mode wins, shown in the visitor's pick for
 * that mode (Midnight or Paper when there is none). See lib/themes.ts.
 */
export function ThemeScript() {
  const modes = JSON.stringify(Object.fromEntries(THEMES.filter((t) => !isHouseTheme(t.id)).map((t) => [t.id, t.mode])));
  const code = `(function(){var e=document.documentElement;try{var m=${modes};var s=localStorage.getItem('${MODE_KEY}');var d=s?s==='dark':true;var p=localStorage.getItem(d?'${DARK_KEY}':'${LIGHT_KEY}');e.classList.toggle('dark',d);e.dataset.theme=d?'dark':'light';if(p&&m[p]===(d?'dark':'light'))e.dataset.t=p;}catch(x){e.classList.add('dark');}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
