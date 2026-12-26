import DelayedLink from "@/components/DelayedLink";

const Pages = [
  { title: "Projects", description: "View my latest projects and designs", href: "/projects" },
  { title: "Resumé", description: "Explore my background and experience", href: "/resume" },
  { title: "Contact", description: "Ways to get in touch with me", href: "/contact" },
];

export default function Discover() {
  return (
    <section id="discover" className="bg-white text-black px-4">
      <div className="container mx-auto max-w-5xl py-12 md:py-16">
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight pb-4 border-b border-black">
          Explore my work<span className="text-orange-500">.</span>
        </h2>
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
