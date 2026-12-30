/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import ContactForm from "@/components/ContactForm";
import SocialButtons from "@/components/SocialButtons";
import ContactCards from "./contactCards";

export default function Contact() {
  return (
    <>
      <section>
        <div className="wrap pad contactGrid">
          <div>
            <h2>Contact details</h2>
            <ContactCards />
            <div className="actions"><SocialButtons /></div>
          </div>
          <div>
            <h2>Send me a message</h2>
            <p>
              Fill out the form below and I&apos;ll get back to you as soon as
              possible. I&apos;m excited to learn about your project and discuss
              how we can work together.
            </p>
            <ContactForm />
          </div>
        </div>
      </section>
      <section className="dark">
        <div className="wrap pad">
          <h2>Other ways to connect</h2>
          <div className="about mt-6 text-neutral-300 leading-8">
            <ul>
              <li>Available for freelance projects</li>
              <li>Open for full-time opportunities</li>
              <li>Happy to discuss collaborations</li>
            </ul>
            <ul>
              <li>Email: Within 24 hours</li>
              <li>Phone: Business hours (9AM - 6PM CET)</li>
              <li>Social media: Within 48 hours</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
