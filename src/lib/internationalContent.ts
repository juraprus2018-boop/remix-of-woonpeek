export const INTERNATIONAL_UPDATED = "2026-12-05";
export const internationalCities = [
  { slug: "amsterdam", city: "Amsterdam", name: "Amsterdam", intro: "Moving to Amsterdam? Compare homes across the city, not just the canal district. Check your commute, the full monthly cost and whether your household can register at the address.", focus: "A room, a studio or a family apartment? Decide how much space you need before comparing Amsterdam listings. If a central address is beyond your budget, compare travel times from other neighbourhoods rather than assuming they will be cheaper.", source: "https://www.amsterdam.nl/en/" },
  { slug: "rotterdam", city: "Rotterdam", name: "Rotterdam", intro: "Find a rental in Rotterdam that fits your daily journey. Compare the address, floor area and asking rent, then check the original listing for viewing options and tenancy conditions.", focus: "When comparing Rotterdam addresses, check which side of the river your work or study destination is on. A direct tram, metro or cycle route may matter more than distance on a map. Ask whether service charges and heating are included.", source: "https://www.rotterdam.nl/" },
  { slug: "the-hague", city: "Den Haag", name: "The Hague", intro: "Searching for housing in The Hague? Dutch advertisements also call the city Den Haag or 's-Gravenhage. This overview combines those municipal names, so you do not miss listings because of spelling.", focus: "Use the exact address when planning a commute to an office, campus or international organisation. Compare registration rules, parking requirements and the inventory before deciding whether a furnished home meets your needs.", source: "https://www.denhaag.nl/en/" },
  { slug: "eindhoven", city: "Eindhoven", name: "Eindhoven", intro: "Relocating to Eindhoven for work or study? Start with current rental advertisements and compare the route to your workplace or campus before arranging a viewing.", focus: "For a move connected to Brainport, check the actual workplace address: Eindhoven and Veldhoven are separate municipalities. Do not assume an Eindhoven listing is close to your employer. Ask about move-in dates and which furniture remains in the home.", source: "https://www.eindhoven.nl/en" },
  { slug: "utrecht", city: "Utrecht", name: "Utrecht", intro: "Compare current Utrecht rentals for your move to the Netherlands. Look beyond the headline rent: service costs, furnishing and the route to work or university can change your overall budget.", focus: "For Utrecht, compare the journey to your specific campus or office rather than just the main station. A house-share and a self-contained apartment have different facilities, so confirm whether the kitchen and bathroom are private or shared.", source: "https://www.utrecht.nl/city-of-utrecht" },
  { slug: "groningen", city: "Groningen", name: "Groningen", intro: "Looking for a room or apartment in Groningen? Compare current advertisements and check occupancy, address registration and the contract before committing to a home from abroad.", focus: "Students should check whether a room is limited to students and whether a guarantor or proof of enrolment is required. Do not assume every Groningen apartment allows sharing. Ask the advertiser about the permitted household and contract duration.", source: "https://gemeente.groningen.nl/" },
] as const;

export const tenantSources = {
  rights: "https://www.government.nl/themes/building-and-housing/housing/rented-housing/step-by-step-plan-for-tenants",
  deposit: "https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom",
  registration: "https://www.netherlandsworldwide.nl/personal-records-database-brp/when-register",
  contract: "https://www.eur.nl/en/education/practical-matters/orientation-arrival/housing/legal-aspects",
  scams: "https://vu.nl/en/about-vu/more-about/information-about-housing-scams",
};

export const expatGuides = [
  { slug: "income-requirements", title: "Income requirements for renting in the Netherlands", description: "Prepare income documents, understand advertiser-specific requirements and avoid treating a tax benefit as a rental guarantee.", sections: [
    { title: "There is no single income rule for every advertisement", text: "Check the income requirement on the original listing. An advertiser may assess gross salary, employment stability, household income or a guarantor. Do not assume a three-times-rent calculation means you will be accepted. Ask which income counts and whether a partner's income is included." },
    { title: "Prepare a clear application", text: "Ask which documents are needed before sending sensitive information. Recent payslips, an employment contract or proof of enrolment may be requested. Share documents only with a verified recipient and avoid sending an unprotected identity document as your first message." },
    { title: "The 30% ruling is not a housing entitlement", text: "A tax benefit does not guarantee approval for a rental. If your payslip reflects an expat tax arrangement, ask how the advertiser assesses it and explain which income is temporary. For eligibility and current tax rules, consult the Dutch tax authority rather than relying on a housing advertisement." },
    { title: "Budget beyond the basic rent", text: "Compare basic rent, service charges, utilities and the deposit separately. For contracts entered into from 1 July 2023, the deposit may be no more than two months of basic rent. This is not a promise that the deposit on every advertisement is correct: verify the contract and keep payment evidence." },
  ], sources: [{ title: "Dutch government: tenant rights and costs", url: tenantSources.rights }, { title: "Dutch government: deposit limits (Dutch)", url: tenantSources.deposit }, { title: "Dutch tax authority: individuals", url: "https://www.belastingdienst.nl/wps/wcm/connect/en/individuals/individuals" }] },
  { slug: "furnished-unfurnished-shell", title: "Furnished, unfurnished or shell: Dutch rental terms", description: "Understand gemeubileerd, gestoffeerd and kaal, and check the inventory and monthly costs before signing.", sections: [
    { title: "Gemeubileerd: furnished", text: "A furnished advertisement usually includes furniture, but the word alone does not tell you what stays. Ask for an inventory covering beds, desks, curtains, appliances and kitchen equipment. Confirm which items belong to the landlord and record their condition at handover." },
    { title: "Gestoffeerd: fitted, not necessarily furnished", text: "Gestoffeerd generally describes a fitted home rather than one with a complete furniture package. Flooring or curtains may be included, but do not assume there is a bed or sofa. Ask exactly what is included in this particular advertisement." },
    { title: "Kaal: shell or bare accommodation", text: "Kaal can mean a home without floor coverings or curtains. It does not provide a complete inventory by itself. Check the kitchen, appliances, light fittings and any installation work you would need to pay for before comparing it with a furnished home." },
    { title: "Compare the full move-in cost", text: "Confirm the basic rent, service charges, utilities, deposit and any proposed payment for items left by a previous tenant. Do not assume furnished means utilities included. Photograph the inventory and meter readings at handover." },
  ], sources: [{ title: "Erasmus University: rental contracts and furnishing", url: tenantSources.contract }, { title: "Dutch government: costs and tenant rights", url: tenantSources.rights }] },
  { slug: "avoid-rental-scams", title: "How to avoid rental scams in Amsterdam and the Netherlands", description: "Check the address, advertiser, viewing and contract before paying or sharing personal documents.", sections: [
    { title: "Verify the home and the person offering it", text: "Search the address and advertiser independently. Compare photographs and contact details across sources. A real address does not prove that the person collecting money is authorised to rent it out. Ask for evidence of ownership or authority if the relationship is unclear." },
    { title: "Arrange a viewing before committing", text: "Visit in person where possible. If you are abroad, ask a trusted person to view it for you. A video call is useful, but it is not proof of ownership. Be cautious when an advertiser refuses a viewing or applies pressure to transfer money immediately." },
    { title: "Check registration and payment details", text: "Ask whether you can register at the address and verify the tenancy conditions. Read the contract before paying, check who receives the payment and retain evidence. A refusal to allow registration, an unusually low rent or unexplained additional fees should prompt further checks." },
    { title: "If something goes wrong", text: "Keep the advertisement, messages, contract and payment records. Contact your bank promptly if you suspect fraud and report it to the police. Students can also ask their institution's housing team for advice. No listing platform can guarantee that every external advertisement is fraud-free." },
  ], sources: [{ title: "VU Amsterdam: housing scam precautions", url: tenantSources.scams }, { title: "Dutch government: tenant checklist", url: tenantSources.rights }] },
  { slug: "renting-without-bsn", title: "Renting in the Netherlands before you have a BSN", description: "Separate the advertiser's application requirements from municipal registration and prepare your move from abroad.", sections: [
    { title: "Ask what the advertiser accepts before arrival", text: "If you do not yet have a BSN, ask the advertiser which documents they accept for an application from abroad. Requirements differ. Do not treat an advertisement as a guarantee that you can sign without a BSN, a Dutch employment contract or an eligible residence status." },
    { title: "Registration for a stay longer than four months", text: "If you will live in the Netherlands for longer than four months, you must register with the municipality where you will live within five days of arrival. Contact the municipality well ahead of time: appointments and required documents vary." },
    { title: "Your address and BSN", text: "After registration you receive a BSN if you do not already have one. Confirm that registration at the rental address is possible before signing. Do not assume the number will be issued immediately at your appointment; ask the municipality about its process." },
    { title: "Short stays need a different check", text: "For a stay of four months or less, consult NetherlandsWorldwide about non-resident registration. A housing booking, a BSN and permission to live or work in the Netherlands are separate matters. Check the official requirements for your own situation." },
  ], sources: [{ title: "NetherlandsWorldwide: when to register", url: tenantSources.registration }, { title: "Erasmus University: registration and rental contracts", url: tenantSources.contract }] },
] as const;

export const internationalStaticPaths = () => ["/expat-housing", "/wohnen-niederlande", ...expatGuides.map(g => `/expat-guide/${g.slug}`)];
export const findInternationalCity = (slug: string) => internationalCities.find(city => city.slug === slug);
export const isInternationalCityIndexable = (count: number) => count >= 6;

export function internationalHead(path: string, title: string, description: string, language: "en" | "de" = "en", indexable = true, article = false) {
  const url = `https://www.woonaanbod-nl.nl${path}`;
  const pageTitle = `${title} | Woonaanbod NL`;
  return {
    meta: [
      { title: pageTitle }, { name: "description", content: description },
      { name: "robots", content: indexable ? "index, follow, max-image-preview:large" : "noindex, follow" },
      { property: "og:title", content: pageTitle }, { property: "og:description", content: description },
      { property: "og:url", content: url }, { property: "og:type", content: article ? "article" : "website" },
      { property: "og:locale", content: language === "en" ? "en_GB" : "de_DE" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org", "@type": article ? "Article" : "CollectionPage",
      name: title, ...(article ? { headline: title, dateModified: INTERNATIONAL_UPDATED } : {}),
      description, url, inLanguage: language,
      publisher: { "@id": "https://www.woonaanbod-nl.nl/#organization" },
    }) }],
  };
}