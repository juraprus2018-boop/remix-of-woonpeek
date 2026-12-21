import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useServerFn } from "@tanstack/react-start";
import { Search, Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
  const [focused, setFocused] = useState(false);
  const [exampleIndex, setExampleIndex] = useState(0);
  const pending = useRef(false);
  const version = useRef(0);
  const id = useId();
  const interpret = useServerFn(interpretSearch);
  useEffect(() => { setText(initialValue); version.current += 1; }, [initialValue]);
  useEffect(() => {
    if (text || focused || busy || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setExampleIndex(index => (index + 1) % copy.examples.length), 5000);
    return () => window.clearInterval(timer);
  }, [text, focused, busy, copy.examples]);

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
    const useLocalFallback = () => {
      parsed = local;
      unsupported = local.remaining ? [local.remaining] : [];
    };
    if (local.remaining) {
      pending.current = true;
      setBusy(true);
      try {
        const response = await interpret({ data: valid.data });
        if (version.current !== currentVersion) return;
        if (response.unavailable || !response.parsed) {
          useLocalFallback();
        } else {
          if (response.parsed.city && !mergeNaturalSearch(local, response.parsed, cities).city) { setError(copy.noCity); return; }
          parsed = mergeNaturalSearch(local, response.parsed, cities);
          unsupported = response.unsupported;
        }
      } catch { useLocalFallback(); }
      finally { pending.current = false; setBusy(false); }
    }
    if (!parsed.city && !parsed.propertyType && parsed.maxPrice === undefined && parsed.minPrice === undefined && !parsed.minBedrooms && !parsed.listingType) { setError(copy.failed); return; }
    if (parsed.minPrice !== undefined && parsed.maxPrice !== undefined && parsed.minPrice > parsed.maxPrice) { setError(copy.failed); return; }
    onSearch(parsed, unsupported);
  }}>
    <label htmlFor={id} className="mb-1 flex items-center gap-2 text-base font-bold text-foreground">
      <Sparkles aria-hidden="true" className="h-5 w-5 shrink-0 text-accent" />{copy.label}
    </label>
    <p id={`${id}-hint`} className="mb-3 text-sm text-muted-foreground">{copy.hint}</p>
    <div className="min-w-0 rounded-lg border border-border bg-card p-2 shadow-card focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
      <div className="relative min-w-0">
        <Textarea id={id} value={text} rows={3} maxLength={240} autoComplete="off" placeholder={copy.examples[exampleIndex] ?? copy.placeholder}
          aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              if (!busy && cities.length > 0) event.currentTarget.form?.requestSubmit();
            }
          }}
          onChange={event => { setText(event.target.value); setError(""); version.current += 1; }}
          className="h-24 min-h-24 resize-none border-0 bg-transparent px-2 py-2 pr-9 text-base leading-6 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0" />
        {text && <Button type="button" variant="ghost" size="icon" aria-label="Wis zoekopdracht" title="Wis zoekopdracht"
          className="absolute right-0 top-1 h-8 w-8 text-muted-foreground"
          onClick={() => { setText(""); setError(""); version.current += 1; }}><X className="h-4 w-4" /></Button>}
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={busy || cities.length === 0} aria-label={copy.button}
        className="h-10 shrink-0 gap-2 bg-accent px-5 text-accent-foreground hover:bg-accent/90">
        {busy ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Search className="h-4 w-4" />}
        <span>{copy.button}</span>
        </Button>
      </div>
    </div>
    {busy && <p role="status" className="mt-2 text-sm text-muted-foreground">{copy.busy}</p>}
    {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
  </form>;
}
