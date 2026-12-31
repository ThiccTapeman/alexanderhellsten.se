/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import { Clock2, CircleCheckBig } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero">
      <div className="wrap">
        <div className="eyebrow">Contact</div>
        <h1>Let&apos;s Work Together</h1>
        <p>
          Need a developer for your team, a hand with an existing project
          or just want to ask how I got the page to float? Feel free to get in touch.
        </p>
        <div className="actions text-sm">
          <div className="flex items-center gap-2">
            <Clock2 size={17} className="text-yellow-300"></Clock2>
            Usually responds within 24 hours
          </div>
          <div className="flex items-center gap-2">
            <CircleCheckBig size={17} className="text-yellow-300"></CircleCheckBig>
            Available for new projects
          </div>
        </div>
      </div>
    </section>
  );
}
