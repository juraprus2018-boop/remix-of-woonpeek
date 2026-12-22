import { useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/seo/SEOHead";
import HuurzoneTip from "@/components/ads/HuurzoneTip";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import PageHeaderBand, { BreadcrumbBar } from "@/components/site/PageHeaderBand";


const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showEmailNotConfirmed, setShowEmailNotConfirmed] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const resendConfirmation = async () => {
    if (!email) {
      toast({
        variant: "destructive",
        title: "E-mailadres ontbreekt",
        description: "Vul eerst je e-mailadres in, dan kan ik de bevestigingsmail opnieuw sturen.",
      });
      return;
    }

    setIsResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Versturen mislukt",
          description: error.message,
        });
        return;
      }

      toast({
        title: "Bevestigingsmail verstuurd",
        description: "Check je inbox (en eventueel spam) en klik op de bevestigingslink.",
      });
      setShowEmailNotConfirmed(false);
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setShowEmailNotConfirmed(false);

    const { error } = await signIn(email, password);

    if (error) {
      const isEmailNotConfirmed =
        error.message === "Email not confirmed" ||
        error.message.toLowerCase().includes("not confirmed");

      if (isEmailNotConfirmed) {
        setShowEmailNotConfirmed(true);
        toast({
          variant: "destructive",
          title: "E-mail nog niet bevestigd",
          description: "Bevestig eerst je e-mailadres of stuur de bevestigingsmail opnieuw.",
        });
        setIsLoading(false);
        return;
      }

      toast({
        variant: "destructive",
        title: "Inloggen mislukt",
        description: error.message === "Invalid login credentials" 
          ? "Onjuiste e-mail of wachtwoord" 
          : error.message,
      });
    } else {
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) {
          supabase.from("profiles").update({ last_login_at: new Date().toISOString() }).eq("user_id", data.user.id).then(() => {});
          supabase.functions.invoke("send-email", {
            body: {
              to: "info@woonaanbod-nl.nl",
              subject: `Gebruiker ingelogd: ${data.user.email}`,
              html: `<h2>Gebruiker ingelogd</h2>
                <p><strong>E-mail:</strong> ${data.user.email}</p>
                <p><strong>Tijdstip:</strong> ${new Date().toLocaleString("nl-NL")}</p>`,
            },
          }).catch(() => {});
        }
      });

      toast({
        title: "Welkom terug!",
        description: "Je bent succesvol ingelogd.",
      });
      supabase.functions.invoke("send-welcome-email").catch(() => {});
      navigate(new URLSearchParams(window.location.search).get("redirect")?.startsWith("/") ? new URLSearchParams(window.location.search).get("redirect")! : "/account");
    }

    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SEOHead
        title="Inloggen | Woonaanbod NL"
        description="Log in op je Woonaanbod NL-account om woningen op te slaan, alerts te beheren en je eigen woning te plaatsen."
        canonical="/login"
        noindex
      />
      <Header />
      <main className="flex-1">
        <BreadcrumbBar action={<Link to="/"><span aria-hidden="true">&larr;</span> Terug naar home</Link>}>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Inloggen" }]} schema={false} />
        </BreadcrumbBar>
        <PageHeaderBand title="Inloggen" intro="Beheer uw bewaarde huurwoningen en ingestelde woonalerts in uw persoonlijke omgeving." />
        <section className="border-b border-border bg-surface-subtle py-12 md:py-[72px]">
          <div className="container">
        <Card className="mx-auto w-full max-w-[560px] rounded-lg border border-border border-t-[3px] border-t-primary bg-card shadow-md">
          <CardHeader className="px-6 pb-2 pt-7 sm:px-9 sm:pt-9">
            <CardTitle className="font-display text-2xl font-semibold text-primary">Inloggen bij Woonaanbod NL</CardTitle>
            <CardDescription className="text-[0.9375rem]">
              Voer uw e-mailadres en wachtwoord in om verder te gaan.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-[18px] px-6 pt-4 sm:px-9">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[0.8125rem] font-semibold text-primary">E-mailadres</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="naam@voorbeeld.nl"
                  className="h-12 text-[0.9375rem]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[0.8125rem] font-semibold text-primary">Wachtwoord</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Uw wachtwoord"
                  className="h-12 text-[0.9375rem]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {showEmailNotConfirmed && (
                <Alert>
                  <Mail className="h-4 w-4" />
                  <div>
                    <AlertTitle>E-mail nog niet bevestigd</AlertTitle>
                    <AlertDescription>
                      Je account is nog niet geactiveerd. Open je bevestigingsmail of stuur 'm opnieuw.
                      <div className="mt-3">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={resendConfirmation}
                          disabled={isResending}
                          className="gap-2"
                        >
                          {isResending && <Loader2 className="h-4 w-4 animate-spin" />}
                          Bevestigingsmail opnieuw sturen
                        </Button>
                      </div>
                    </AlertDescription>
                  </div>
                </Alert>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4 px-6 pb-7 sm:px-9 sm:pb-9">
              <Button type="submit" variant="navy" className="h-12 w-full text-[0.9375rem]" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Inloggen
              </Button>
              <p className="w-full border-l-[3px] border-primary bg-surface-subtle px-3.5 py-3 text-[0.8125rem] text-muted-foreground">
                Nog geen account?{" "}
                <Link to="/aanmelden" className="font-semibold text-primary underline underline-offset-[3px]">Registreer hier</Link>. Nog geen woonalert?{" "}
                <Link to="/woonmelding" className="font-semibold text-primary underline underline-offset-[3px]">Stel gratis een woonalert in</Link>.
              </p>
              <HuurzoneTip
                title="Zoek je een huurwoning?"
                text="Veel verhuurders op onze site verhuren via Huurzone. Met een gratis account daar reageer je direct op nieuwe woningen."
              />
            </CardFooter>
          </form>
        </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Login;
