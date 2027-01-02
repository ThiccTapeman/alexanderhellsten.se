/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import { Clock2, CircleCheckBig, MapPin } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero">
      <div className="wrap">
        <div className="eyebrow">Contact</div>
        <h1>Let&apos;s Work Together</h1>
        <p>
          I’m open to full-time remote roles and freelance work. I build web
          apps with React and Next.js, make games in Unity and write Minecraft mods.
          If you’d like to work together or just want to ask how I got the page
          to float, feel free to get in touch!
        </p>
        <div className="actions text-sm">
          <div className="flex items-center gap-2">
            <Clock2 size={17} className="text-yellow-300"></Clock2>
            I usually reply to emails within 24 hours
          </div>
          <div className="flex items-center gap-2">
            <CircleCheckBig size={17} className="text-yellow-300"></CircleCheckBig>
            Available for new projects
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={17} className="text-yellow-300"></MapPin>
            Based in Sweden
          </div>
        </div>
      </div>
    </section>
  );
}
