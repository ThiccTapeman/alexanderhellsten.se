/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import DelayedLink from "./DelayedLink";

// Will make an action button that is unified with the rest of the buttons. Works with both downloads, links, and delayed links
export default function ActionButton({
  href,
  children,
  additionalClasses = "",
  className = "text-xs sm:text-base flex items-center gap-2 font-semibold rounded transition duration-200 cursor-pointer",
  secondary,
  secondaryInverted,
  transparent,
  target,
  rel,
  p = "px-8 py-3",
  w = "w-max",
  delay = 0,
  download,
}) {
  let style = "bg-yellow-300 text-black hover:bg-amber-500 hover:text-white";
  if (secondary) {
    style = "bg-white border-1 text-black hover:bg-black hover:text-white";
  } else if (secondaryInverted) {
    style = "bg-black border-1 border-black text-white hover:bg-white hover:text-black";
  } else if (transparent) {
    style = "bg-transparent border-1 text-black hover:bg-white hover:text-black";
  }

  return (
    <DelayedLink
      href={href}
      className={[className, p, w, style, additionalClasses].filter(Boolean).join(" ")}
      delay={delay}
      target={target}
      rel={rel}
      download={download}>
      {children}
    </DelayedLink>
  );
}
