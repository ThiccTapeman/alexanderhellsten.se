/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

"use client";

import { usePathname } from "next/navigation";
import { useLoading } from "@/components/LoadingProvider";

import Link from "next/link";

const FILE_EXT = /\.(pdf|docx?|xlsx?|csv|zip|png|jpe?g|gif|mp4|mp3)$/i;

/** Start the loader while Next fetches the page. */
export default function DelayedLink({
  href,
  children,
  className,
  delay = 400,
  download,
  target,
  rel,
  closeMenu,
  "aria-current": current,
}) {
  const pathname = usePathname();
  const { show } = useLoading();

  if (download || FILE_EXT.test(href) || /^(?:[a-z]+:|\/\/)/i.test(href)) {
    return (
      <a href={href} className={className} download={download} target={target} rel={rel}>
        {children}
      </a>
    );
  }

  function onNavigate(event) {
    closeMenu?.();
    if (href === pathname) return event.preventDefault();
    if (delay <= 0 || new URL(href, window.location.href).pathname === pathname) return;
    show();
  }

  return (
    <Link aria-current={current} href={href} className={className} onNavigate={onNavigate} target={target} rel={rel}>
      {children}
    </Link>
  );
}
