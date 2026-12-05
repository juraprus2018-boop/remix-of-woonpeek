import { createFileRoute } from "@tanstack/react-router";
import GermanHousingGuide from "@/pages/GermanHousingGuide";
import { internationalHead } from "@/lib/internationalContent";

export const Route = createFileRoute("/wohnen-niederlande/")({
  head: () => internationalHead("/wohnen-niederlande", "Wohnung oder WG-Zimmer in den Niederlanden mieten", "Mietangebote für Studium und Arbeit vergleichen: Anmeldung, BSN, Kaution, Ausstattung und Schutz vor Wohnungsbetrug verständlich erklärt.", "de", true, true),
  component: GermanHousingGuide,
});
