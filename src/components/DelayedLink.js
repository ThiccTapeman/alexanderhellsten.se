/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLoading } from "@/components/LoadingProvider";

import Link from "next/link";

const FILE_EXT = /\.(pdf|docx?|xlsx?|csv|zip|png|jpe?g|gif|mp4|mp3)$/i;

/** Only delay plain clicks that change the current page. */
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
  const router = useRouter();
  const { show } = useLoading();

  const nativeLink = download || FILE_EXT.test(href) || /^(?:[a-z]+:|\/\/)/i.test(href);

  function onClick(event) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (target && target !== "_self") return;

    closeMenu?.();
    if (nativeLink || delay <= 0) return;
    if (event.currentTarget.pathname === pathname) {
      if (href === pathname) event.preventDefault();
      return;
    }

    event.preventDefault();
    show();
    setTimeout(() => router.push(href), delay);
  }

  if (nativeLink || delay > 0) {
    return (
      <a aria-current={current} href={href} className={className} onClick={onClick}
        download={download} target={target} rel={rel}>
        {children}
      </a>
    );
  }

  return (
    <Link aria-current={current} href={href} className={className} onClick={onClick} target={target} rel={rel}>
      {children}
    </Link>
  );
}
