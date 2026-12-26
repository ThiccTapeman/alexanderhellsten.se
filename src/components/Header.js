/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

"use client";

import { FileText, Briefcase, Mail, House } from "lucide-react";
import { Menu, MenuButton, MenuItems, MenuItem } from "@headlessui/react";
import { DyslexicToggleButton, useDyslexic } from "./Dyslexic";
import Logo from "./Logo";
import DelayedLink from "./DelayedLink";
import HeaderNavigationLink from "./HeaderNavigationLink";

export default function Header() {
  const { dyslexic } = useDyslexic();

  return (
    <header className="p-4 bg-black text-white fixed w-full top-0 z-40 border-b border-neutral-800">
      <div className="container max-w-5xl mx-auto flex items-center justify-between">
        <Logo></Logo>
        <nav className="flex items-center gap-4 md:gap-7">
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold">
            <DelayedLink href="/#work" delay={0}>Work</DelayedLink>
            <DelayedLink href="/#about" delay={0}>About</DelayedLink>
            <DelayedLink href="/contact" className="border border-neutral-500 px-4 py-2 rounded">Contact</DelayedLink>
          </div>
          <Menu as="div" className="">
            <MenuButton className="group flex flex-col gap-1 justify-center relative w-7 h-7 items-end text-white focus:outline-none">
              <div className="w-5 h-1 rounded bg-white transition-all duration-200            group-data-[active]:translate-y-2	                                group-hover:w-7 group-data-[active]:opacity-0"></div>
              <div className="w-7 h-1 rounded bg-white transition-all duration-200 absolute   group-data-[active]:rotate-45 group-data-[active]:translate-x-0   group-hover:w-7"></div>
              <div className="w-7 h-1 rounded bg-white transition-all duration-200						group-data-[active]:-rotate-45 group-data-[active]:translate-x-0  group-hover:w-7"></div>
              <div className="w-3 h-1 rounded bg-white transition-all duration-200            group-data-[active]:-translate-y-2                                group-hover:w-7 group-data-[active]:opacity-0"></div>
            </MenuButton>
            <MenuItems
              transition
              className="group absolute top-9 left-0 w-full mt-2 shadow-lg bg-white text-black focus:outline-none origin-top transition duration-200 ease-in-out data-closed:-translate-y-1 data-closed:opacity-0 -z-10">
              <div className="p-3 py-10 flex container mx-auto flex-col md:flex-row md:justify-between gap-3">
                <div className="flex flex-col gap-3 w-full">
                  <h3 className="text-xs text-black/80 font-bold">
                    Quick Links
                  </h3>
                  <HeaderNavigationLink
                    href="/"
                    delay="delay-100"
                    title="Home"
                    description="Quick overview of me"
                    Icon={House}></HeaderNavigationLink>
                  <HeaderNavigationLink
                    href="/projects"
                    delay="delay-200"
                    title="Projects"
                    description="View my latest projects and designs"
                    Icon={Briefcase}></HeaderNavigationLink>
                  <HeaderNavigationLink
                    href="/resume"
                    delay="delay-300"
                    title="Resumé"
                    description="View and download my latest resumé"
                    Icon={FileText}></HeaderNavigationLink>
                  <HeaderNavigationLink
                    href="/contact"
                    delay="delay-400"
                    title="Contact"
                    description="Ways to get in touch with me"
                    Icon={Mail}></HeaderNavigationLink>
                </div>
                <div className="flex flex-col gap-3 mt-6 w-full align-middle justify-center">
                  <h3 className={`${dyslexic ? "hidden md:block " : ""}text-2xl text-black/80 font-bold w-full text-center`}>
                    Dyslexic?
                  </h3>
                  <p className={`${dyslexic ? "hidden md:block " : ""}text-black/80 w-full text-center md:w-2/3 mx-auto mb-5`}>
                    This website uses the OpenDyslexic font to improve
                    readability for dyslexic users. Toggle it below.
                  </p>
                  <DyslexicToggleButton></DyslexicToggleButton>
                </div>
              </div>
            </MenuItems>
          </Menu>
        </nav>
      </div>
    </header>
  );
}
