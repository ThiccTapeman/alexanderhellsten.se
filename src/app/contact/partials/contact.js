/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import ContactForm from "@/components/ContactForm";
import DelayedLink from "@/components/DelayedLink";
import SocialButtons from "@/components/SocialButtons";
import ContactCards from "./contactCards";

export default function Contact() {
  return (
    <>
      <section>
        <div className="wrap pad contactGrid">
          <div>
            <h2>Contact details</h2>
            <ContactCards />
            <div className="actions"><SocialButtons /></div>
            <div className="mt-3 flex gap-4 text-neutral-600">
              <DelayedLink className="textLink" href="/projects">Projects</DelayedLink>
              <DelayedLink className="textLink" href="/resume">Résumé</DelayedLink>
            </div>
            <p className="text-sm">
              You can call me between 9 AM and 6 PM CET. I usually reply
              on social media within 48 hours.
            </p>
          </div>
          <div>
            <h2>Send me a message</h2>
            <p>
              A couple of lines about what you’re working on is plenty.
              If there’s something I can try out, send me a link as well.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>
      <section className="dark">
        <div className="wrap pad about">
          <div>
            <h2>Web development</h2>
            <p>
              I work with React, Next.js, TypeScript and Node.js. On this
              site I built both the pages you’re looking at and the admin
              panel I use to add projects.
            </p>
          </div>
          <div>
            <h2>Game development</h2>
            <p>
              For a game jam I used Unity and C# to let players rewind time
              and play alongside their past selves. I also make Minecraft
              mods in Java, including Backpack Keybinds.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
