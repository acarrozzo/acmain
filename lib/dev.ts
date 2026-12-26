/**
 * True while building and developing, false on the live site. The temporary
 * tools (the per-media display selectors on article pages, the layout buttons
 * on the home page) and the corner button that opens them exist only when
 * this is true.
 */
export const DEV_TOOLS = process.env.NODE_ENV !== "production";
