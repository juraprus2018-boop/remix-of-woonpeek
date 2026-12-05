import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import InternationalCity from "@/pages/InternationalCity";
import { internationalRentalsOptions } from "@/lib/internationalQueries";
import { findInternationalCity, internationalHead, isInternationalCityIndexable } from "@/lib/internationalContent";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/expat-housing/$city/")({
  loader: ({ params, context }) => {
    if (!findInternationalCity(params.city)) throw notFound();
    return context.queryClient.ensureQueryData(internationalRentalsOptions(params.city));
  },
  head: ({ params, loaderData }) => {
    const city = findInternationalCity(params.city);
    return internationalHead(`/expat-housing/${params.city}`, city ? `Apartments & houses for rent in ${city.name}` : "Rental city unavailable",
      city ? `Compare current rentals in ${city.name}, asking rents and practical moving advice. Check the original advertisement for availability and response options.` : "This rental city overview is unavailable.",
      "en", Boolean(loaderData && isInternationalCityIndexable(loaderData.totalCount)));
  },
  component: CityPage,
  notFoundComponent: () => <div className="container py-12"><h1 className="text-2xl font-bold">Rental city not found</h1></div>,
  errorComponent: CityError,
});
function CityPage() { const { city } = Route.useParams(); return <InternationalCity slug={city} />; }
function CityError() { const router = useRouter(); return <div className="container py-12" role="alert"><h1 className="text-2xl font-bold">Rentals could not be loaded</h1><p className="my-4">Please try again. No rental figures are shown while the source is unavailable.</p><Button onClick={() => { void router.invalidate(); }}>Try again</Button></div>; }
