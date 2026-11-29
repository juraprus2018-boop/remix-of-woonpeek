import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { trackDaisyconClick } from "@/hooks/usePageTracking";
import { ExternalLink, Zap } from "lucide-react";
import { useTranslation } from "react-i18next";

export const useHuurzoneLink = () =>
  useQuery({
    queryKey: ["huurzone-link"],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("daisycon_banners")
        .select("click_url")
        .ilike("advertiser_name", "huurzone%")
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();
      return (data?.click_url as string | undefined) ?? null;
    },
    staleTime: 30 * 60 * 1000,
  });

/** Copy for visitors on the EN/DE/FR site, mostly expats searching from abroad. */
const FOREIGN_COPY: Record<string, Required<HuurzoneTipProps>> = {
  en: {
    title: "Moving to the Netherlands?",
    text: "Most Dutch rentals are gone within days. With a free Huurzone account you can contact private landlords directly, also from abroad.",
    buttonText: "Create a free Huurzone account",
  },
  de: {
    title: "Umzug in die Niederlande?",
    text: "Die meisten Mietwohnungen sind in wenigen Tagen weg. Mit einem kostenlosen Huurzone-Konto kontaktieren Sie private Vermieter direkt, auch aus dem Ausland.",
    buttonText: "Kostenloses Huurzone-Konto erstellen",
  },
  fr: {
    title: "Vous déménagez aux Pays-Bas ?",
    text: "La plupart des locations partent en quelques jours. Avec un compte Huurzone gratuit, contactez directement les propriétaires privés, même depuis l'étranger.",
    buttonText: "Créer un compte Huurzone gratuit",
  },
};

interface HuurzoneTipProps {
  title?: string;
  text?: string;
  buttonText?: string;
}

/**
 * Affiliate tipblok voor Huurzone. Toont niets als er geen actieve
 * Huurzone-link in de database staat.
 */
const HuurzoneTip = ({
  title = "Sneller reageren op woningen?",
  text = "Met een gratis account bij Huurzone reageer je direct op woningen van particuliere verhuurders.",
  buttonText = "Maak een gratis account bij Huurzone",
}: HuurzoneTipProps) => {
  const { i18n } = useTranslation();
  const foreign = FOREIGN_COPY[(i18n.resolvedLanguage ?? i18n.language ?? "nl").slice(0, 2)];
  if (foreign) ({ title, text, buttonText } = foreign);
  const { data: huurzone } = useHuurzoneLink();
  if (!huurzone) return null;

  const open = () => {
    trackDaisyconClick(null as any, huurzone, "huurzone.nl");
    window.open(huurzone, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="rounded-lg border-2 border-primary/20 bg-primary/5 p-4">
      <p className="flex items-start gap-2 font-semibold leading-snug">
        <Zap className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <span className="min-w-0">{title}</span>
      </p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      <Button
        className="mt-3 h-auto min-h-10 w-full gap-2 whitespace-normal py-2.5 text-center leading-snug"
        onClick={open}
      >
        <span className="min-w-0 break-words">{buttonText}</span>
        <ExternalLink className="h-4 w-4 shrink-0" />
      </Button>
      <p className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">{foreign ? "Ad" : "Advertentie"}</p>
    </div>
  );
};

export default HuurzoneTip;
