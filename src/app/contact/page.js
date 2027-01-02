/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

// "/contact"

import PortfolioIdentity from "@/components/PortfolioIdentity";
import Hero from "./partials/hero";
import Contact from "./partials/contact";

export const metadata = {
  title: "Contact Alexander Hellstén | Web & Game Developer",
  description:
    "I’m a web and game developer based in Sweden. Get in touch about remote roles or freelance work with React, Next.js, Unity or Minecraft mods.",
  alternates: {
    canonical: "https://alexanderhellsten.se/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="portfolio contact">
      <PortfolioIdentity contact />
      <Hero></Hero>
      <Contact></Contact>
    </main>
  );
}
