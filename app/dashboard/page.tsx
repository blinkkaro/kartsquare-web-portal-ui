import React, { Suspense } from "react";
import DashboardView from "@/components/pages/dashboard";
import { seoPrivate } from "@/lib/seo/buildMetadata";
import MainLayout from "../mainLayout";

export const metadata = seoPrivate({
  title: "Service provider dashboard",
  description: "Manage your services, leads and bookings on Kartsquare.",
});

export default function Dashboard() {
  return (
    <MainLayout>
      {/* useSearchParams (the ?welcome=1 hand-off from setup) needs a Suspense boundary. */}
      <Suspense fallback={null}>
        <DashboardView />
      </Suspense>
    </MainLayout>
  );
}
