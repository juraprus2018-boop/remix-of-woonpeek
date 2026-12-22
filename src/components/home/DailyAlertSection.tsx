import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { BellRing, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import TurnstileWidget from "@/components/security/TurnstileWidget";
import MunicipalityCitySelect from "@/components/search/MunicipalityCitySelect";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  appartement: "Appartement",
  huis: "Huis",
  vakantiehuis: "Vakantiehuis",
};

const DailyAlertSection = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

  // E-mailadres uit de homepage-balk (?email=) alvast invullen.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("email");
    if (fromUrl && emailRegex.test(fromUrl)) setEmail(fromUrl);
  }, []);

  const subscribe = useMutation({
    mutationFn: async (payload: {
      email?: string;
      city: string;
      property_type?: string;
      search_label?: string;
      turnstileToken?: string | null;
    }) => {
      const { data, error } = await supabase.functions.invoke("daily-alert-subscribe", {
        body: payload,
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Gelukt",
        description: data?.message || "Je bent ingeschreven voor alerts.",
      });
      setEmail("");
      setCity("");
      setPropertyType("");
      setTurnstileToken(null);
    },
    onError: (error: unknown) => {
      toast({
        variant: "destructive",
        title: "Inschrijven mislukt",
        description: error instanceof Error ? error.message : "Probeer het later opnieuw.",
      });
    },
  });

  const handleSubmit = () => {
    if (!city) {
      toast({
        variant: "destructive",
        title: "Stad vereist",
        description: "Selecteer een stad waarvoor je alerts wilt ontvangen.",
      });
      return;
    }

    if (!user) {
      const cleanedEmail = email.trim().toLowerCase();
      if (!cleanedEmail || !emailRegex.test(cleanedEmail)) {
        toast({
          variant: "destructive",
          title: "Ongeldig e-mailadres",
          description: "Vul een geldig e-mailadres in.",
        });
        return;
      }
    }

    if (turnstileSiteKey && !turnstileToken) {
      toast({
        variant: "destructive",
        title: "Captcha vereist",
        description: "Vink de captcha aan voordat je je inschrijft.",
      });
      return;
    }

    subscribe.mutate({
      email: user ? undefined : email.trim().toLowerCase(),
      city,
      property_type: propertyType || undefined,
      search_label: propertyType
        ? `${PROPERTY_TYPE_LABELS[propertyType]} in ${city}`
        : undefined,
      turnstileToken,
    });
  };

  const handleTokenChange = useCallback((token: string | null) => {
    setTurnstileToken(token);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ city?: string }>).detail;
      if (detail?.city) setCity(detail.city);
    };
    window.addEventListener("woonaanbod-nl:prefill-alert", handler as EventListener);
    return () =>
      window.removeEventListener("woonaanbod-nl:prefill-alert", handler as EventListener);
  }, []);

  return (
    <section id="daily-alert" className="scroll-mt-24 border-b border-border bg-surface-subtle py-12 md:py-[72px]">
      <div className="container">
        <div className="mx-auto max-w-[560px] rounded-lg border border-border border-t-[3px] border-t-primary bg-card p-6 shadow-md sm:p-9">
          <h2 className="mb-2 font-display text-2xl font-semibold text-primary">Uw woonwensen</h2>
          <p className="mb-6 text-[0.9375rem] text-muted-foreground">Kies uw voorkeursstad en woningtype. Uitschrijven kan altijd met één klik.</p>
          <div className="flex flex-col gap-[18px]">
            <MunicipalityCitySelect
              id="alert-city"
              value={city}
              onChange={setCity}
              hideHelper
            />


            <div>
              <label
                htmlFor="alert-property-type"
                className="mb-1.5 block text-[0.8125rem] font-semibold text-primary"
              >
                Woningtype
              </label>
              <select
                id="alert-property-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="flex h-12 w-full rounded-md border border-input bg-card px-3.5 py-2 text-[0.9375rem] text-primary ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="">Alle woningtypes</option>
                <option value="appartement">Appartement</option>
                <option value="huis">Huis</option>
                <option value="vakantiehuis">Vakantiehuis</option>
              </select>
            </div>


            {!user ? (
              <div>
                <label
                  htmlFor="alert-email"
                  className="mb-1.5 block text-[0.8125rem] font-semibold text-primary"
                >
                  E-mailadres *
                </label>
                <Input
                  id="alert-email"
                  type="email"
                  placeholder="naam@voorbeeld.nl"
                  className="h-12 text-[0.9375rem]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSubmit();
                  }}
                />
              </div>
            ) : (
              <div>
                <span className="mb-1.5 block text-[0.8125rem] font-semibold text-primary">
                  E-mailadres
                </span>
                <div className="flex h-12 items-center truncate rounded-md border border-input bg-surface-subtle px-3.5 text-[0.9375rem] text-foreground">
                  {user.email}
                </div>
              </div>
            )}


            <TurnstileWidget siteKey={turnstileSiteKey} onTokenChange={handleTokenChange} />

            <Button
              onClick={handleSubmit}
              disabled={subscribe.isPending}
              className="h-12 w-full gap-2 text-[0.9375rem]"
            >
              {subscribe.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <BellRing className="h-5 w-5" />
              )}
              Woonalert activeren
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DailyAlertSection;
