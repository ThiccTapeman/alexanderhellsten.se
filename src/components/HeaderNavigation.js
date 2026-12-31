"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Popover, PopoverButton, PopoverBackdrop, PopoverPanel } from "@headlessui/react";
import { ArrowUpRight, FileText, Layers, House, Mail } from "lucide-react";
import { skipImageOptimization } from "@/lib/image-config.mjs";
import { DyslexicToggleButton } from "./Dyslexic";
import DelayedLink from "./DelayedLink";
import Loader from "floating-transitions";
import { ReduceMotionButton, useMotion } from "./Motion";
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
          <span>{title}</span>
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
          <ActiveLine pathname={pathname} />
          <Popover>
            {({ open, close }) => (
              <>
                <PopoverButton className="menu">
                  <span>{open ? "Close" : "Menu"}<i aria-hidden="true" /></span>
                </PopoverButton>
                <MenuPanel open={open}>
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
                    <div className="preferences">
                      <DyslexicToggleButton />
                      <ReduceMotionButton />
                    </div>
                  </div>
                </MenuPanel>
              </>
            )}
          </Popover>
        </nav>
      </div>
    </header>
  );
}

function getMenuItems(panel) {
  const items = panel.querySelectorAll(":scope > .menuGrid :is(.routes a, .eyebrow, .pick img, .pick a > span, button)");
  return Array.from(items, (source) => ({ source, include: true }));
}

function MenuPanel({ open, children }) {
  const { reduced } = useMotion();
  const panel = useRef(null);
  const shade = useRef(null);
  const transition = useRef(null);
  const wasOpen = useRef(false);

  useLayoutEffect(() => {
    if (reduced) transition.current?.stop();
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    const container = panel.current;
    if (open) {
      if (!transition.current) container.scrollTop = 0;
      // Focus before the panel moves above the viewport.
      container.querySelector(".routes a")?.focus({ preventScroll: true });
    }

    if (reduced) return;
    if (transition.current) {
      transition.current.setOpen(open);
      return;
    }

    const backdrop = shade.current;
    container.dataset.moving = "";
    backdrop.dataset.moving = "";

    transition.current = new Loader({
      enabled: !reduced,
      container,
      getTargets: getMenuItems,
      background: "#101013",
      onSlide(opacity, lines) {
        backdrop.style.opacity = opacity;
        container.style.setProperty("--lines", lines);
      },
      onStop() {
        delete container.dataset.moving;
        delete backdrop.dataset.moving;
        container.style.removeProperty("--lines");
        backdrop.style.removeProperty("opacity");
        transition.current = null;
      },
    });
    transition.current.setOpen(open);
  }, [open, reduced]);

  useLayoutEffect(() => () => transition.current?.stop(), []);

  // Keep the panel mounted for the exit, but hand focus back straight away.
  return (
    <>
      <PopoverBackdrop static ref={shade} className="shade" inert={!open} />
      <PopoverPanel static ref={panel} className="dropdown" focus inert={!open}>
        {children}
      </PopoverPanel>
    </>
  );
}

function ActiveLine({ pathname }) {
  const { reduced } = useMotion();
  const line = useRef(null);

  useLayoutEffect(() => {
    const element = line.current;
    const nav = element.parentElement;
    const links = Array.from(nav.querySelectorAll(":scope > a"));
    const active = links.find(link => link.hasAttribute("aria-current"));
    element.hidden = !active;
    if (!active) return;

    function position(animate) {
      const previous = element.getBoundingClientRect();
      const bounds = active.getBoundingClientRect();
      const mobile = !bounds.width;
      const width = mobile ? document.documentElement.clientWidth / links.length : bounds.width;
      const left = mobile ? links.indexOf(active) * width : bounds.left;
      const right = left + width;
      element.style.left = left + "px";
      element.style.width = width + "px";
      if (!animate || reduced || !previous.width || previous.left === left) return;

      const start = Math.min(previous.left, left);
      const end = Math.max(previous.right, right);
      const overshoot = Math.sign(left - previous.left) * (mobile ? 2 : 4);
      const limit = document.documentElement.clientWidth - width;
      const past = Math.max(0, Math.min(limit, left + overshoot));
      const frame = (x, size) => ({ left: x + "px", width: size + "px" });
      element.animate([
        frame(previous.left, previous.width),
        { ...frame(start, end - start), offset: .38 },
        { ...frame(past, width), offset: .81 },
        frame(left, width),
      ], { duration: 550, easing: "cubic-bezier(.31,.05,.17,1)" });
    }

    position(true);
    const observer = new ResizeObserver(() => position(false));
    observer.observe(nav);
    observer.observe(nav.closest("header"));
    return () => {
      observer.disconnect();
      for (const animation of element.getAnimations()) animation.cancel();
    };
  }, [pathname, reduced]);

  return <span className="activeLine" ref={line} aria-hidden="true" />;
}
