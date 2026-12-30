/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import Entries from "./entries";

import { getContent } from "@/lib/content";

export default async function Experiences({ inverted = false }) {
  const experiences = await getContent("experiences");
  return <Entries title="Work experience" items={experiences} inverted={inverted} />;
}
