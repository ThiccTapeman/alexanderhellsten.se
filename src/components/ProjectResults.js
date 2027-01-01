import DelayedLink from "./DelayedLink";

function ResultDate({ date }) {
  if (!date) return null;
  const formatted = new Date(date).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" });
  return <small className="block">As of <time dateTime={date}>{formatted}</time></small>;
}

export function ResultLinks({ href, results }) {
  if (!href || !results?.length) return null;
  return <div className="my-4 flex flex-wrap gap-4">
    {results.map(result => <DelayedLink key={result.sectionId + ":" + result.id}
      href={href + "#section-" + result.sectionId}
      className="border-l-2 border-orange-400 pl-3 text-sm break-words hover:underline focus-visible:outline">
      <span aria-hidden="true">{result.icon}</span>{" "}
      <strong className="text-lg">{result.value}</strong> {result.label}
      <ResultDate date={result.date} />
    </DelayedLink>)}
  </div>;
}

export function ResultDetails({ section }) {
  const { layout, columns, date } = section;
  const rows = section.rows.filter(row => row.value);
  if (!rows.length) return null;

  return <div className="mt-6 space-y-3">
    {layout === "table" ? <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={section.title}>
      <table className="w-full text-left">
        <thead className="border-b-2 border-orange-400">
          <tr>{columns.map((name, index) => <th key={index} scope="col" className="p-3">{name}</th>)}</tr>
        </thead>
        <tbody>{rows.map(row => <tr key={row.id} className="border-b border-[var(--section-border)]">
          <th scope="row" className="p-3 font-normal">{row.label}</th>
          <td className="p-3 font-bold">{row.value}</td>
          {row.extra.map((cell, index) => <td key={index} className="p-3">{cell}</td>)}
        </tr>)}</tbody>
      </table>
    </div> : <dl className={layout === "stats" ? "grid gap-6 sm:grid-cols-3" : "space-y-2"}>
      {rows.map(row => <div key={row.id} className={layout === "stats" ? "border-l-2 border-orange-400 pl-4 break-words" : "flex flex-wrap gap-2"}>
        <dt>{row.label}</dt>
        <dd className={layout === "stats" ? "text-3xl font-bold" : "font-bold"}>{row.value}</dd>
      </div>)}
    </dl>}
    <ResultDate date={date} />
  </div>;
}
