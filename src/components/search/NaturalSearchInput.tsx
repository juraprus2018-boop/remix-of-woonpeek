import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useServerFn } from "@tanstack/react-start";
import { Search, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { interpretSearch } from "@/lib/naturalSearch.functions";
import { mergeNaturalSearch, parseNaturalSearch, type ParsedSearch } from "@/lib/naturalSearch";
import { searchTextSchema } from "@/lib/naturalSearchAi";
import { naturalSearchCopy } from "@/lib/naturalSearchCopy";

export default function NaturalSearchInput({ cities, initialValue = "", onSearch }: {
  cities: string[];
  initialValue?: string;
  onSearch: (parsed: ParsedSearch, unsupported: string[]) => void;
}) {
  const { i18n } = useTranslation();
  const copy = naturalSearchCopy[i18n.language.slice(0, 2) as keyof typeof naturalSearchCopy] ?? naturalSearchCopy.nl;
  const [text, setText] = useState(initialValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const version = useRef(0);
  const id = useId();
  const interpret = useServerFn(interpretSearch);
  useEffect(() => { setText(initialValue); version.current += 1; }, [initialValue]);

  return <form className="w-full" onSubmit={async event => {
    event.preventDefault();
    if (pending.current) return;
    const valid = searchTextSchema.safeParse(text);
    if (!valid.success) { setError(copy.invalid); return; }
    const local = parseNaturalSearch(valid.data, cities);
    const currentVersion = version.current;
    setError("");
    let parsed = local;
    let unsupported: string[] = [];
    if (local.remaining) {
      pending.current = true;
      setBusy(true);
      try {
        const response = await interpret({ data: valid.data });
        if (version.current !== currentVersion) return;
        if (response.unavailable || !response.parsed) { setError(copy.failed); return; }
        if (response.parsed.city && !mergeNaturalSearch(local, response.parsed, cities).city) { setError(copy.noCity); return; }
        parsed = mergeNaturalSearch(local, response.parsed, cities);
        unsupported = response.unsupported;
      } catch { setError(copy.failed); return; }
      finally { pending.current = false; setBusy(false); }
    }
    if (!parsed.city && !parsed.propertyType && parsed.maxPrice === undefined && parsed.minPrice === undefined && !parsed.minBedrooms && !parsed.listingType) { setError(copy.failed); return; }
    if (parsed.minPrice !== undefined && parsed.maxPrice !== undefined && parsed.minPrice > parsed.maxPrice) { setError(copy.failed); return; }
    onSearch(parsed, unsupported);
  }}>
    <label htmlFor={id} className="mb-2 block text-sm font-semibold text-foreground">{copy.label}</label>
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-card p-1.5 shadow-card">
      <div className="relative min-w-0 flex-1">
        <Input id={id} type="search" value={text} maxLength={240} autoComplete="off" placeholder={copy.placeholder}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={event => { setText(event.target.value); setError(""); version.current += 1; }}
          className="h-11 border-0 bg-transparent pr-8 shadow-none focus-visible:ring-0" />
        {text && <Button type="button" variant="ghost" size="icon" aria-label="Wis zoekopdracht" title="Wis zoekopdracht"
          className="absolute right-0 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground"
          onClick={() => { setText(""); setError(""); version.current += 1; }}><X className="h-4 w-4" /></Button>}
      </div>
      <Button type="submit" disabled={busy || cities.length === 0} aria-label={copy.button}
        className="h-11 shrink-0 gap-2 bg-accent px-3 text-accent-foreground hover:bg-accent/90 sm:px-5">
        {busy ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Search className="h-4 w-4" />}
        <span className="hidden sm:inline">{copy.button}</span>
      </Button>
    </div>
    {busy && <p role="status" className="mt-2 text-sm text-muted-foreground">{copy.busy}</p>}
    {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
  </form>;
}
