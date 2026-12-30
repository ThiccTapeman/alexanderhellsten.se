import DelayedLink from "@/components/DelayedLink";

const Pages = [
  { title: "Projects", description: "View my latest projects and designs", href: "/projects" },
  { title: "Résumé", description: "Explore my background and experience", href: "/resume" },
  { title: "Contact", description: "Ways to get in touch with me", href: "/contact" },
];

export default function Discover() {
  return (
    <section id="discover">
      <div className="wrap pad">
        <h2 className="heading">Explore my work</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-8 pt-6">
          {Pages.map(({ title, description, href }) => (
            <DelayedLink
              key={href}
              href={href}
              className="flex flex-col gap-1 border-b border-gray-200 pb-5 group">
              <h3 className="text-xl font-bold group-hover:text-orange-600">{title}</h3>
              <p className="text-gray-600 text-sm">{description}</p>
            </DelayedLink>
          ))}
        </div>
      </div>
    </section>
  );
}
