import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { DyslexicToggleButton } from "./Dyslexic";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="siteFooter">
      <div className="wrap">
        <div>
          <Logo className="brand" />
          <small className="block text-neutral-400">© {new Date().getFullYear()} My Portfolio</small>
        </div>
        <div className="actions">
          <Link href="/#work">Work</Link>
          <Link href="/#about">About</Link>
          <DyslexicToggleButton />
          <a className="out" href="#top">Back to top <ArrowUp size={16} /></a>
        </div>
      </div>
    </footer>
  );
}
