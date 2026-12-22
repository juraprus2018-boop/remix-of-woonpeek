import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import NaturalSearchInput from "@/components/search/NaturalSearchInput";
import { matchCity } from "@/lib/fuzzyCity";
import type { ParsedSearch } from "@/lib/naturalSearch";
import { cn } from "@/lib/utils";

const TYPES = ["appartement", "huis", "studio", "kamer"] as const;
const PRICES = [750, 1000, 1250, 1500, 2000, 2500, 3000] as const;
const ANY = "alle";

/** One search block: place, type and budget first, free-text AI search as the second tab. */
export default function HomeSearch({ cities, onSearch }: {
  cities: string[];
  onSearch: (parsed: ParsedSearch, unsupported: string[]) => void;
}) {
  const { t } = useTranslation();
  const id = useId();
  const [mode, setMode] = useState<"classic" | "ai">("classic");
  const [city, setCity] = useState("");
  const [type, setType] = useState<string>(ANY);
  const [maxPrice, setMaxPrice] = useState<string>(ANY);

  const tab = (value: "classic" | "ai", label: string, icon?: React.ReactNode) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === value}
      onClick={() => setMode(value)}
      className={cn(
        "-mb-px inline-flex items-center gap-1.5 border-b-2 px-1 pb-2 text-sm font-semibold transition-colors",
        mode === value ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}{label}
    </button>
  );

  return (
    <div className="rounded-lg bg-card p-4 shadow-card sm:p-5">
      <div role="tablist" aria-label={t("home.searchModes")} className="mb-4 flex gap-5 border-b border-border">
        {tab("classic", t("home.tabClassic"))}
        {tab("ai", t("home.tabAi"), <Sparkles aria-hidden="true" className="h-4 w-4 text-accent" />)}
      </div>

      {mode === "classic" ? (
        <form
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            const place = city.trim();
            const propertyType = TYPES.find((value) => value === type);
            const max = maxPrice === ANY ? undefined : Number(maxPrice);
            onSearch({
              ...(place ? { city: matchCity(place, cities) ?? place } : {}),
              ...(propertyType ? { propertyType } : {}),
              ...(max !== undefined ? { maxPrice: max } : {}),
              listingType: "huur",
              structured: !!propertyType || max !== undefined || !place,
            }, []);
          }}
        >
          <div className="min-w-0 sm:col-span-3">
            <label htmlFor={`${id}-city`} className="mb-1 block text-sm font-semibold text-foreground">{t("home.searchPlace")}</label>
            <Input id={`${id}-city`} value={city} onChange={(event) => setCity(event.target.value)} list={`${id}-cities`}
              autoComplete="off" placeholder={t("home.searchPlacePlaceholder")} className="h-12 bg-background text-base" />
            <datalist id={`${id}-cities`}>
              {cities.slice(0, 400).map((name) => <option key={name} value={name} />)}
            </datalist>
          </div>
          <div className="min-w-0">
            <label htmlFor={`${id}-type`} className="mb-1 block text-sm font-semibold text-foreground">{t("home.searchType")}</label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id={`${id}-type`} className="h-12 bg-background text-base"><SelectValue>{type === ANY ? t("home.searchAnyType") : t(`home.type_${type}`)}</SelectValue></SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>{t("home.searchAnyType")}</SelectItem>
                {TYPES.map((value) => <SelectItem key={value} value={value}>{t(`home.type_${value}`)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="min-w-0">
            <label htmlFor={`${id}-max`} className="mb-1 block text-sm font-semibold text-foreground">{t("home.searchMax")}</label>
            <Select value={maxPrice} onValueChange={setMaxPrice}>
              <SelectTrigger id={`${id}-max`} className="h-12 bg-background text-base"><SelectValue>{maxPrice === ANY ? t("home.searchNoMax") : `€ ${Number(maxPrice).toLocaleString("nl-NL")}`}</SelectValue></SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>{t("home.searchNoMax")}</SelectItem>
                {PRICES.map((value) => <SelectItem key={value} value={String(value)}>€ {value.toLocaleString("nl-NL")}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" variant="accent" className="h-12 gap-2 px-6 text-base font-bold">
            <Search aria-hidden="true" className="h-5 w-5" />{t("home.searchBtn")}
          </Button>
        </form>
      ) : (
        <NaturalSearchInput cities={cities} onSearch={onSearch} />
      )}
    </div>
  );
}
