import { createFileRoute, notFound } from "@tanstack/react-router";
import InternationalGuide from "@/pages/InternationalGuide";
import { expatGuides, internationalHead } from "@/lib/internationalContent";

export const Route = createFileRoute("/expat-guide/$guide/")({
  beforeLoad: ({ params }) => { if (!expatGuides.some(guide => guide.slug === params.guide)) throw notFound(); },
  head: ({ params }) => {
    const guide = expatGuides.find(item => item.slug === params.guide);
    return internationalHead(`/expat-guide/${params.guide}`, guide?.title ?? "Guide unavailable", guide?.description ?? "This rental guide is unavailable.", "en", Boolean(guide), true);
  },
  component: GuidePage,
  notFoundComponent: () => <div className="container py-12"><h1 className="text-2xl font-bold">Guide not found</h1></div>,
});
function GuidePage() { const { guide } = Route.useParams(); return <InternationalGuide slug={guide} />; }
