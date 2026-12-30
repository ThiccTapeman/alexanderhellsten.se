/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

"use client";

import { Send } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function ContactForm({ debug, initialRemainingMs = 0 }) {
  // Adds in a debug state.
  const [form, setForm] = useState({
    name: debug ? "Dwayne Johnsson" : "",
    email: debug ? "thicctapeman@gmail.com" : "",
    subject: debug ? "Dwayne Johnsson" : "",
    message: debug ? "Dwayne Johnsson * Dwayne Johnsson" : "",
    website: "",
  });

  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [remainingMs, setRemainingMs] = useState(initialRemainingMs);
  const abortRef = useRef(null);

  useEffect(() => {
    // Live countdown from cookie
    const readCookieMs = () => {
      const row = document.cookie
        .split("; ")
        .find((r) => r.startsWith("contact_sent="));
      if (!row) return 0;
      const sentAt = Number(row.split("=")[1]);
      const ttl = 5 * 60 * 1000;
      return Math.max(0, ttl - (Date.now() - sentAt));
    };

    const tick = () => {
      const fromCookie = readCookieMs();
      setRemainingMs((prev) => {
        const next = Math.max(fromCookie, prev - 1000);
        return next < 0 ? 0 : next;
      });
    };

    // Sync immediately, then every second
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Update the form to the new values
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  // Checks if the message to be sent contains all the content it should
  const valid =
    form.name.trim().length >= 2 &&
    isEmail(form.email) &&
    form.subject.trim().length >= 2 &&
    form.message.trim().length >= 10;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!valid) {
      setError("Please fill all fields correctly.");
      return;
    }
    setStatus("loading");
    if (!form.website) trackEvent("contact_submit");

    // Times the request out
    const controller = new AbortController();
    abortRef.current = controller;
    const t = setTimeout(() => controller.abort(), 16000);

    try {
      const res = await fetch("/api/contactme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        if (!form.website) trackEvent("contact_success");
        setStatus("sent");
        setForm({ name: "", email: "", subject: "", message: "", website: "" });
        // API should've set contact_sent=Date.now
        // fallback in case proxy strips Set-Cookie
        if (!document.cookie.includes("contact_sent=")) {
          document.cookie = `contact_sent=${Date.now()}; path=/; max-age=${
            60 * 5
          }`;
        }
      } else {
        if (!form.website) trackEvent("contact_error", { reason: "server", status: res.status });
        setStatus("error");
        setError(data.error || `Request failed with ${res.status}`);
      }
    } catch (err) {
      if (!form.website) trackEvent("contact_error", { reason: err.name === "AbortError" ? "timeout" : "network" });
      setStatus("error");
      setError(
        err.name === "AbortError" ? "Request timed out." : "Network error."
      );
    } finally {
      clearTimeout(t);
      abortRef.current = null;
    }
  };

  const secs = Math.floor((remainingMs / 1000) % 60);
  const mins = Math.floor(remainingMs / 1000 / 60);

  const blocked = remainingMs > 0;

  return (
    <form onSubmit={onSubmit} name="contactme" noValidate>
      <input type="hidden" name="form-name" value="contactme" />
      <input
        type="text"
        name="website"
        aria-hidden="true"
        autoComplete="off"
        tabIndex={-1}
        style={{ position: "absolute", left: "-9999px" }}
        value={form.website}
        onChange={onChange}
      />

      {blocked && (
        <p className="mt-4 text-sm">
          You recently sent a message. Try again in {mins}:
          {String(secs).padStart(2, "0")}
        </p>
      )}

      <label>
        Your name
        <input name="name" autoComplete="name" placeholder="Your full name"
          value={form.name} onChange={onChange} required disabled={blocked} />
      </label>
      <label>
        Email address
        <input type="email" name="email" autoComplete="email" placeholder="your.email@example.com"
          value={form.email} onChange={onChange} required disabled={blocked} />
      </label>
      <label>
        Subject
        <input name="subject" placeholder="What is this about?"
          value={form.subject} onChange={onChange} required disabled={blocked} />
      </label>
      <label>
        Message
        <textarea name="message" rows={4}
          placeholder="Tell me about your project, timeline, budget, or any questions you have..."
          value={form.message} onChange={onChange} required disabled={blocked} />
      </label>
      <button type="submit" className="btn" disabled={blocked || status === "loading" || !valid}>
        {blocked
          ? `Wait ${mins}:${String(secs).padStart(2, "0")}`
          : status === "loading"
          ? "Sending..."
          : "Send message"}
        <Send size={20} />
      </button>

      {status === "sent" && <p role="status">Sent</p>}
      {status === "error" && <p role="alert">{error || "Failed to send"}</p>}
    </form>
  );
}
