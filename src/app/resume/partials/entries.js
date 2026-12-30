import { ArrowUpRight } from "lucide-react";

export default function Entries({ title, items, inverted, showDescription = true }) {
  return (
    <section className={inverted ? "history dark" : "history"}>
      <div className="wrap pad">
        <h2 className="heading">{title}</h2>
        {items.map((item) => (
          <article key={item.id ?? item.title} className="entry">
            <div className="date">
              {item.date}
              {item.current && <span>Current</span>}
              {item.recent && <span>Most Recent</span>}
            </div>
            <div>
              <h3>
                {item.projectLink ? (
                  <a href={item.projectLink} target="_blank" rel="noreferrer">
                    {item.title} <ArrowUpRight size={17} className="inline" />
                  </a>
                ) : item.title}
              </h3>
              <b>{item.school || item.company}</b>
              {showDescription && <p>{item.description}</p>}
              {item.projectLink && (
                <a href={item.projectLink} target="_blank" rel="noreferrer" className="hidden print:block">
                  {item.projectLink}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
