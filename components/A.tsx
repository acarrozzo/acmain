/** Does this link leave the site? */
export function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

/**
 * The arrow after any link that leaves the site. The word joiner before it and
 * the nowrap on `.ext` keep the arrow on the line with the word it follows.
 */
export function ExternalMark() {
  return (
    <span className="ext">
      {"\u2060"}
      <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d="M3 9 9 3M4 3h5v5" />
      </svg>
      <span className="ext-sr"> (opens in a new tab)</span>
    </span>
  );
}

/**
 * A link. Use it wherever the address can be outside the site: an outside
 * address opens in a new tab and gets the arrow; an inside one is a plain link.
 * `mark={false}` leaves the arrow off, for a control that is only an icon.
 */
export function A({
  href,
  children,
  mark = true,
  ...rest
}: Omit<React.ComponentProps<"a">, "href" | "target" | "rel"> & { href: string; mark?: boolean }) {
  const ext = isExternal(href);
  return (
    <a href={href} {...rest} {...(ext ? { target: "_blank", rel: "noopener" } : {})}>
      {children}
      {ext && mark && <ExternalMark />}
    </a>
  );
}
