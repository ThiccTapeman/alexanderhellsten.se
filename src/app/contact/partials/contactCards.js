/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import ContactCard from "@/components/ContactCard";
import { Mail, Phone, MapPinned } from "lucide-react";

export default function ContactCards() {
  return (
    <div className="details">
      <ContactCard
        href="mailto:alexanderhellsten7@gmail.com"
        title={"Email"}
        value="alexanderhellsten7@gmail.com">
        <Mail size={20}></Mail>
      </ContactCard>
      <ContactCard
        href="tel:+46704735886"
        copy
        text="0704735886"
        title={"Phone"}
        value="+46 070 473 58 86">
        <Phone size={20}></Phone>
      </ContactCard>
      <ContactCard
        title={"Location"}
        value="Södermanland, Sweden"
        href="https://www.google.com/maps/place/Södermanland+County/@59.0072016,16.3283747,8z/data=!4m6!3m5!1s0x465ed834436269a7:0x300fef341e48af0!8m2!3d59.0336349!4d16.7518899!16zL20vMHp3YnY?entry=ttu&g_ep=EgoyMDI1MDgwNS4wIKXMDSoASAFQAw%3D%3D"
        target="_blank"
        rel="noopener noreferrer">
        <MapPinned size={20}></MapPinned>
      </ContactCard>
    </div>
  );
}
