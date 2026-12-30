/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

"use client";

import { Copy } from "lucide-react";
import { useState, useEffect, useRef } from "react";

export default function ContactCard({
  children,
  href,
  title,
  copy,
  text,
  description,
  value,
  icon,
  ...props
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  function handleClick(e) {
    if (copy) {
      e.preventDefault();
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
    }
  }

  useEffect(() => {
    if (copied) {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1200);
    }
    return () => clearTimeout(timerRef.current);
  }, [copied]);

  return (
    <div className="detail">
      <span>{children}{title}</span>
      <div className="flex items-center gap-3">
        <a href={href} {...props}>{value}</a>
        {copy && (
          <button onClick={handleClick} aria-label="Copy phone number" className="p-2">
            <Copy size={16} />
          </button>
        )}
        <span role="status">{copied && "Copied"}</span>
      </div>
      {description && <p>{description}</p>}
    </div>
  );
}
