"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { Popover, PopoverButton, PopoverBackdrop, PopoverPanel } from "@headlessui/react";
import { ArrowUpRight, FileText, Layers, House, Mail } from "lucide-react";
import { skipImageOptimization } from "@/lib/image-config.mjs";
import { DyslexicToggleButton } from "./Dyslexic";
import DelayedLink from "./DelayedLink";
import Logo from "./Logo";

const pages = [
  { href: "/", title: "Home", Icon: House },
  { href: "/projects", title: "Projects", Icon: Layers },
  { href: "/resume", title: "Résumé", Icon: FileText },
  { href: "/contact", title: "Contact", Icon: Mail },
];

export default function HeaderNavigation({ articles }) {
  const pathname = usePathname();

  function pageLinks(close) {
    return pages.map(({ href, title, Icon }) => {
      const active = pathname === href || pathname.startsWith(href + "/");
      return (
        <DelayedLink key={href} href={href} closeMenu={close} aria-current={active ? "page" : undefined}>
          {close && <Icon aria-hidden="true" />}
          {title}
          {close && !active && <ArrowUpRight className="routeArrow" aria-hidden="true" />}
        </DelayedLink>
      );
    });
  }

  return (
    <header className="siteHeader">
      <div className="wrap">
        <Logo className="brand" />
        <nav aria-label="Main">
          {pageLinks()}
          <Popover>
            {({ open, close }) => (
              <>
                <PopoverButton className="menu">{open ? "Close" : "Menu"}<i aria-hidden="true" /></PopoverButton>
                <PopoverBackdrop className="shade" />
                <PopoverPanel className="dropdown" focus>
                  <div className="wrap menuGrid">
                    <div className="routes">{pageLinks(close)}</div>
                    {articles.length > 0 && (
                      <div className="pick">
                        <div className="eyebrow">Project articles</div>
                        {articles.map(({ href, title, image }, index) => (
                          <DelayedLink key={href} href={href} closeMenu={close}
                            aria-current={pathname === href ? "page" : undefined}>
                            {index === 0 && image && (
                              <Image src={image} alt="" width={420} height={125}
                                unoptimized={skipImageOptimization(image)} />
                            )}
                            <span>{title} <ArrowUpRight size={17} aria-hidden="true" /></span>
                          </DelayedLink>
                        ))}
                      </div>
                    )}
                    <DyslexicToggleButton />
                  </div>
                </PopoverPanel>
              </>
            )}
          </Popover>
        </nav>
      </div>
    </header>
  );
}
