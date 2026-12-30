/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import Entries from "./entries";
import { getContent } from "@/lib/content";

export default async function Education({ inverted = false, showDesctription = true }) {
  const educations = await getContent("education");
  return <Entries title="Education" items={educations} inverted={inverted} showDescription={showDesctription} />;
}
