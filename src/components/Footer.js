import Logo from "./Logo";
import { Copyright } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-black text-white p-4 border-t border-neutral-700">
      <div className="container max-w-5xl mx-auto flex flex-wrap justify-between items-center gap-4 py-8">
        <Logo></Logo>
        <p className="flex gap-2 items-center text-sm text-gray-300">
          <Copyright size={15}></Copyright> {new Date().getFullYear()} My
          Portfolio
        </p>
      </div>
    </footer>
  );
}
