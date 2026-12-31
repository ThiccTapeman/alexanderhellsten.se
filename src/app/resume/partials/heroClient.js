/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

"use client";

import DelayedLink from "@/components/DelayedLink";
import ActionButton from "@/components/ActionButton";
import TagSlider from "@/components/TagSlider";
import TechnologyTag from "@/components/TechnologyTag";
import { Printer, Mail, Phone, MapPinned, Globe } from "lucide-react";


export default function Hero({
  technologies,
  showDownload = true,
  listView = false,
  showContactInfo = false,
  showContactActions = false,
}) {
  return (
    <section className={showDownload ? "hero" : "bg-black h-max w-full p-4"}>
      <div className={showDownload ? "wrap" : "container mx-auto text-white flex flex-col items-between justify-center h-full mb-10 lg:mb-10 " + (showContactInfo ? "mt-20" : "mt-40")}>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div className={showDownload ? "min-w-0" : "w-full lg:w-2/3"}>
            {showDownload && <div className="eyebrow">Résumé</div>}
            <h1 className={showDownload ? "" : "text-3xl md:text-4xl lg:text-5xl font-bold w-max"}>
              Alexander Hellstén
            </h1>
            <div className="mt-1 text-lg md:text-xl text-gray-300">
              Full Stack Developer
            </div>
            <p className="mt-5 text-md md:text-lg lg:w-full">
              I’ve been programming for over five years, mostly building web apps
              with React and Next.js and making games in Unity. I’ve led small
              game jam teams and written tools I use across projects. I’m now
              looking for my first paid developer role.
            </p>
            {showDownload && (
              <>
                <div className="mt-4 text-sm text-neutral-300">
                  <a className="hover:underline" href="mailto:alexanderhellsten7@gmail.com">alexanderhellsten7@gmail.com</a>
                  {" · "}Södermanland, Sweden
                </div>
                <div className="actions">
                  <button className="btn" onClick={() => window.print()}><Printer size={17} />Print / Save PDF</button>
                  <DelayedLink className="btn line" href="/contact"><Mail size={17} />Contact me</DelayedLink>
                  <a className="out" href="/_Alexander_Hellsten_Resume.pdf" download>Download résumé</a>
                </div>
              </>
            )}
            {!showDownload && showContactActions && (
              <div className="mt-10 flex gap-4">
                <ActionButton href="mailto:alexanderhellsten7@gmail.com">
                  <Mail size={20}></Mail>Contact Me
                </ActionButton>
                <ActionButton
                  href="https://alexanderhellsten.se"
                  secondary
                  target="_blank"
                  rel="noreferrer">
                  <Globe size={20}></Globe>Visit My Website
                </ActionButton>
              </div>
            )}
          </div>
          {showContactInfo && (
            <aside className="w-full lg:w-1/3 rounded-2xl border border-white/10 bg-white/5 p-6">
              <h2 className="text-lg font-semibold mb-4">Contact</h2>
              <div className="flex flex-col gap-3 text-sm text-gray-300">
                <a
                  className="flex items-center gap-3 hover:text-white"
                  href="mailto:alexanderhellsten7@gmail.com">
                  <Mail size={16}></Mail>
                  alexanderhellsten7@gmail.com
                </a>
                <div className="flex items-center gap-3">
                  <Phone size={16}></Phone>
                  +46 70 473 58 86
                </div>
                <a
                  className="flex items-center gap-3 hover:text-white"
                  href="https://alexanderhellsten.se">
                  <Globe size={16}></Globe>
                  alexanderhellsten.se
                </a>
                <div className="flex items-center gap-3">
                  <MapPinned size={16}></MapPinned>
                  Sodermanland, Sweden
                </div>
              </div>
            </aside>
          )}
        </div>
        <div className="w-full mt-8">
          <div className="mb-2 font-bold">Technologies I&apos;ve worked with:</div>
        </div>
        <div className={showDownload ? "print:hidden" : ""}>
          <TagSlider content={technologies} as={TechnologyTag} listView={listView} />
        </div>
        {showDownload && (
          <div className="hidden print:block">{technologies.map((tech) => tech.title).join(", ")}</div>
        )}
      </div>
    </section>
  );
}
