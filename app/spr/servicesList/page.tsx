import { Suspense } from "react";
import { pageTab } from "@/lib/seo/buildMetadata";
import ProviderServicesList from "@/components/pages/provider/servicesList";

export const metadata = pageTab(
  "My services",
  "Create, edit, and publish the services you offer on kartsquare.",
);

export default function ServicesListPage() {
  // useSearchParams (the ?welcome=1 hand-off from setup) needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <ProviderServicesList />
    </Suspense>
  );
}
