// Dagelijks Facebook-schema: één bericht per dag, per weekdag een eigen onderwerp.
// Pure logica zonder netwerk of database, zodat het schema en de teksten getest kunnen worden.

export const DAILY_SITE_URL = "https://www.woonaanbod-nl.nl";

export interface DailyCity {
  name: string;
  slug: string;
  /** Alle schrijfwijzen waaronder de gemeente in het aanbod voorkomt. */
  aliases: string[];
  /** Steden met veel internationale zoekers krijgen ook Engelstalige tags. */
  expat?: boolean;
  student?: boolean;
}

const city = (name: string, slug: string, extra: Partial<DailyCity> = {}): DailyCity => ({
  name, slug, aliases: [name], ...extra,
});

const AMSTERDAM = city("Amsterdam", "amsterdam", { expat: true, student: true });
const ROTTERDAM = city("Rotterdam", "rotterdam", { expat: true, student: true });
const EINDHOVEN = city("Eindhoven", "eindhoven", { expat: true, student: true });
const DEN_BOSCH = city("Den Bosch", "den-bosch", { aliases: ["Den Bosch", "'s-Hertogenbosch"] });
const TILBURG = city("Tilburg", "tilburg", { student: true });
const BREDA = city("Breda", "breda", { student: true });
const UTRECHT = city("Utrecht", "utrecht", { expat: true, student: true });
const GRONINGEN = city("Groningen", "groningen", { expat: true, student: true });
const NIJMEGEN = city("Nijmegen", "nijmegen", { student: true });
const LEIDEN = city("Leiden", "leiden", { expat: true, student: true });
const MAASTRICHT = city("Maastricht", "maastricht", { expat: true, student: true });
const DEN_HAAG = city("Den Haag", "den-haag", { aliases: ["Den Haag", "'s-Gravenhage"], expat: true });
const HAARLEM = city("Haarlem", "haarlem");
const AMERSFOORT = city("Amersfoort", "amersfoort");
const ALMERE = city("Almere", "almere");

export type DailyKind = "city" | "budget" | "today" | "highlight";

export interface DailyPlan {
  /** Datum in Nederland, JJJJ-MM-DD. */
  date: string;
  /** 0 = zondag ... 6 = zaterdag, in Nederlandse tijd. */
  weekday: number;
  kind: DailyKind;
  /** Steden in volgorde van voorkeur; ook de terugval als een ander onderwerp te weinig aanbod heeft. */
  cities: DailyCity[];
  /** Schuift wekelijks op, zodat teksten en steden afwisselen. */
  rotation: number;
}

/** Vast weekschema. Stadsdagen rouleren wekelijks over hun lijst. */
const WEEK: Record<number, { kind: DailyKind; cities: DailyCity[] }> = {
  1: { kind: "city", cities: [AMSTERDAM, ROTTERDAM] },
  2: { kind: "city", cities: [EINDHOVEN, DEN_BOSCH, TILBURG, BREDA] },
  3: { kind: "budget", cities: [ROTTERDAM, AMSTERDAM] },
  4: { kind: "city", cities: [UTRECHT, GRONINGEN, NIJMEGEN, LEIDEN, MAASTRICHT] },
  5: { kind: "today", cities: [AMSTERDAM, UTRECHT, EINDHOVEN] },
  6: { kind: "highlight", cities: [EINDHOVEN, ROTTERDAM, UTRECHT] },
  0: { kind: "city", cities: [DEN_HAAG, HAARLEM, AMERSFOORT, ALMERE] },
};

export const BUDGET_MAX_PRICE = 1200;
export const AFFORDABLE_PRICE = 1500;
/** Onder dit aantal woningen is een overzichtsbericht te mager; dan volgt de volgende stad. */
export const MIN_CITY_LISTINGS = 6;
export const MIN_TODAY_LISTINGS = 5;

function dutchDateParts(now: Date): { date: string; weekday: number; dayNumber: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  const utc = Date.UTC(Number(get("year")), Number(get("month")) - 1, Number(get("day")));
  return { date, weekday: new Date(utc).getUTCDay(), dayNumber: Math.floor(utc / 86400000) };
}

/** Nederlandse kalenderdag, inclusief de juiste UTC-grenzen tijdens zomer- en wintertijd. */
export function dutchDayWindow(now: Date): { start: string; end: string } {
  const { date } = dutchDateParts(now);
  const toMidnight = (date: string) => {
    const utc = new Date(`${date}T00:00:00Z`);
    const offset = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Amsterdam", timeZoneName: "longOffset",
    }).formatToParts(utc).find((p) => p.type === "timeZoneName")?.value ?? "GMT+01:00";
    const parts = offset.match(/GMT([+-])(\d{2}):(\d{2})/);
    const minutes = parts ? (Number(parts[2]) * 60 + Number(parts[3])) * (parts[1] === "-" ? -1 : 1) : 0;
    return new Date(utc.getTime() - minutes * 60000).toISOString();
  };
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return { start: toMidnight(date), end: toMidnight(next.toISOString().slice(0, 10)) };
}

export function planForDate(now: Date): DailyPlan {
  const { date, weekday, dayNumber } = dutchDateParts(now);
  const entry = WEEK[weekday] ?? WEEK[1]!;
  const rotation = Math.floor(dayNumber / 7);
  const start = rotation % entry.cities.length;
  const cities = [...entry.cities.slice(start), ...entry.cities.slice(0, start)];
  return { date, weekday, kind: entry.kind, cities, rotation };
}

/** Meetbare link: elk bericht krijgt een eigen utm_content. */
export function trackedUrl(path: string, content: string): string {
  const url = new URL(path, DAILY_SITE_URL);
  url.searchParams.set("utm_source", "facebook");
  url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", "dagelijks");
  url.searchParams.set("utm_content", content);
  return url.toString();
}

export const cityUrl = (c: DailyCity) => trackedUrl(`/huurwoningen/${c.slug}`, `stad-${c.slug}`);
export const budgetUrl = () =>
  trackedUrl(`/woning-zoeken?aanbod=huur&max_prijs=${BUDGET_MAX_PRICE}`, `budget-${BUDGET_MAX_PRICE}`);
export const todayUrl = () => trackedUrl("/vandaag", "nieuw-vandaag");

function tagName(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]/g, "").toLowerCase();
}

function unique(tags: string[]): string[] {
  return [...new Set(tags.filter((t) => t.length > 1))];
}

export function cityHashtags(c: DailyCity): string {
  const n = tagName(c.name);
  const tags = [`#huurwoning${n}`, `#hurenin${n}`, `#${n}`, "#huurwoning", "#woonruimte", "#tehuur"];
  if (c.student) tags.push(`#kamer${n}`);
  if (c.expat) tags.push(`#${n}housing`, "#housingnetherlands");
  return unique(tags).join(" ");
}

/** Tags voor één woning: de stad staat voorop, want daar zoeken mensen op. */
export function propertyHashtags(cityName: string | null | undefined, listingType: string): string {
  const n = tagName(cityName || "");
  const huur = listingType === "huur";
  const tags = n
    ? [huur ? `#huurwoning${n}` : `#koopwoning${n}`, huur ? `#hurenin${n}` : `#wonenin${n}`, `#${n}`]
    : [];
  tags.push(huur ? "#huurwoning" : "#koopwoning", "#woonruimte", huur ? "#tehuur" : "#tekoop");
  return unique(tags).join(" ");
}

const BUDGET_TAGS = "#huurwoning #betaalbaarhuren #woonruimte #tehuur #starterswoning #woningzoeken";
const TODAY_TAGS = "#nieuwaanbod #huurwoning #woonruimte #tehuur #woningzoeken #huren";

const nl = (n: number) => n.toLocaleString("nl-NL");
const variant = <T>(list: T[], rotation: number): T => list[rotation % list.length]!;

export interface CityStats {
  total: number;
  newThisWeek: number;
  affordable: number;
}

export function cityCaption(c: DailyCity, stats: CityStats, rotation: number): string {
  const opening = variant([
    `Huurwoning zoeken in ${c.name}? Er staan nu ${nl(stats.total)} huurwoningen online.`,
    `${nl(stats.total)} huurwoningen in ${c.name}, op één plek bij elkaar.`,
    `Op zoek naar woonruimte in ${c.name}? Vandaag staan er ${nl(stats.total)} huurwoningen online.`,
  ], rotation);
  const facts: string[] = [];
  if (stats.newThisWeek > 0) {
    facts.push(stats.newThisWeek === 1
      ? "Deze week kwam er 1 nieuwe woning bij."
      : `Deze week kwamen er ${nl(stats.newThisWeek)} nieuwe woningen bij.`);
  }
  if (stats.affordable > 0) {
    facts.push(`${nl(stats.affordable)} van de woningen kosten € ${nl(AFFORDABLE_PRICE)} per maand of minder.`);
  }
  const share = variant([
    `Ken je iemand die een woning zoekt in ${c.name}? Tag of deel dit bericht.`,
    `Zoekt een vriend of collega woonruimte in ${c.name}? Stuur dit bericht door.`,
    `Deel dit bericht met iemand die in ${c.name} wil wonen.`,
  ], rotation);
  return [
    opening,
    ...(facts.length ? [facts.join(" ")] : []),
    "",
    `Bekijk het actuele aanbod in ${c.name}:`,
    cityUrl(c),
    "",
    share,
    "",
    cityHashtags(c),
  ].join("\n");
}

export function budgetCaption(total: number, topCities: string[], rotation: number): string {
  const opening = variant([
    `Huren tot € ${nl(BUDGET_MAX_PRICE)} per maand? Er staan nu ${nl(total)} huurwoningen binnen dat budget online.`,
    `${nl(total)} huurwoningen tot € ${nl(BUDGET_MAX_PRICE)} per maand, uit heel Nederland.`,
    `Zoek je een betaalbare huurwoning? Vandaag staan er ${nl(total)} woningen tot € ${nl(BUDGET_MAX_PRICE)} per maand online.`,
  ], rotation);
  const where = topCities.length ? `Onder meer in ${listWords(topCities)}.` : "";
  return [
    opening,
    ...(where ? [where] : []),
    "",
    "Bekijk alle woningen binnen dit budget:",
    budgetUrl(),
    "",
    "Ken je iemand met een krap budget die een woning zoekt? Deel dit bericht.",
    "",
    BUDGET_TAGS,
  ].join("\n");
}

export function todayCaption(total: number, topCities: string[], rotation: number): string {
  const opening = variant([
    `Nieuw vandaag: ${nl(total)} huurwoningen die vandaag zijn toegevoegd.`,
    `Vandaag kwamen er ${nl(total)} nieuwe huurwoningen bij.`,
    `Vers aanbod voor het weekend: ${nl(total)} huurwoningen die vandaag zijn toegevoegd.`,
  ], rotation);
  const where = topCities.length ? `Er is bijvoorbeeld nieuw aanbod in ${listWords(topCities)}.` : "";
  return [
    opening,
    ...(where ? [where] : []),
    "",
    "Bekijk wat er vandaag nieuw is:",
    todayUrl(),
    "",
    "Nieuwe woningen gaan vaak snel. Deel dit met iemand die zoekt.",
    "",
    TODAY_TAGS,
  ].join("\n");
}

function listWords(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} en ${items[items.length - 1]}`;
}
