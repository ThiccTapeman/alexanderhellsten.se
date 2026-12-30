/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import { Github, Codepen } from "lucide-react";

export default function SocialButtons({ additionalClasses = "", ...props }) {
  return (
    <div className={`flex flex-wrap gap-4 ${additionalClasses}`} {...props}>
      <a className="out" href="https://github.com/ThiccTapeman"><Github size={17} /> GitHub</a>
      <a className="out" href="https://codepen.io/Alexander-Hellsten"><Codepen size={17} /> CodePen</a>
    </div>
  );
}
