/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import DelayedLink from "@/components/DelayedLink";
import { Download, Mail, SquareArrowOutUpRight } from "lucide-react";

export default function Contact({ showDownload = true }) {
  return (
    <section className="dark invitation">
      <div className="wrap pad">
        <h2>Ready to work together?</h2>
        <p>
          I’m based in Sweden and open to remote work. If you’re hiring
          or could use a hand with a project, I’d love to hear what you’re building.
        </p>
        <div className="actions">
          <DelayedLink className="btn" href={showDownload ? "/contact" : "mailto:alexanderhellsten7@gmail.com"}>
            <Mail size={16} /> Get in touch
          </DelayedLink>
          {showDownload ? (
            <a className="btn line" href="/_Alexander_Hellsten_Resume.pdf" download>
              <Download size={16} /> Download résumé
            </a>
          ) : (
            <a className="btn line" href="https://alexanderhellsten.se">
              <SquareArrowOutUpRight size={16} /> Visit my website
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
