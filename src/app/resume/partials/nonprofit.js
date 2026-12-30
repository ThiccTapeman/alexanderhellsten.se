/*
 *
 * Code was written by Alexander Hellstén
 * Github: https://github.com/ThiccTapeman
 * Project Github: https://github.com/ThiccTapeman/alexanderhellsten.se
 *
 */

import Entries from "./entries";
import { getContent } from "@/lib/content";
import { independentProjects } from "@/lib/project-details.mjs";

export default async function Nonprofit({ inverted = false }) {
  const nonprofit = independentProjects(await getContent("projects"));
  return <Entries title="Development work" items={nonprofit} inverted={inverted} />;
}
