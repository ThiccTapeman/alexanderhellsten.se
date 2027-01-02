const home = "https://alexanderhellsten.se/";
const person = {
  "@type": "Person",
  "@id": home + "#person",
  name: "Alexander Hellstén",
  alternateName: "ThiccTapeman",
  url: home,
  homeLocation: { "@type": "Country", name: "Sweden" },
  sameAs: [
    "https://github.com/ThiccTapeman",
    "https://modrinth.com/user/thicctapeman1",
  ],
};

export default function PortfolioIdentity({ contact = false }) {
  const owner = { "@id": person["@id"] };
  const site = {
    "@type": "WebSite",
    "@id": home + "#website",
    url: home,
    name: person.name,
    publisher: owner,
  };

  const graph = [person, site];
  if (contact) {
    graph.push({
      "@type": "ContactPage",
      url: home + "contact",
      isPartOf: { "@id": site["@id"] },
      mainEntity: owner,
    });
  }

  const data = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data.replace(/</g, "\\u003c") }} />;
}
