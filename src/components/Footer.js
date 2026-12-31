import DelayedLink from "@/components/DelayedLink";
import { ArrowUp } from "lucide-react";
import { DyslexicToggleButton } from "./Dyslexic";
import { ReduceMotionButton } from "./Motion";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="siteFooter">
      <div className="wrap">
        <div>
          <Logo className="brand" />
          <small className="block text-neutral-400">© {new Date().getFullYear()} Alexander Hellstén</small>
        </div>
        <div className="actions">
          <DelayedLink href="/#work">Work</DelayedLink>
          <DelayedLink href="/#about">About</DelayedLink>
          <DyslexicToggleButton />
          <ReduceMotionButton />
          <a className="out" href="#top">Back to top <ArrowUp size={16} /></a>
        </div>
      </div>
    </footer>
  );
}
