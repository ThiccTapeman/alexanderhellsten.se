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
          I&apos;m always interested in new opportunities and exciting projects.
          Let&apos;s discuss how we can bring your ideas to life.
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
