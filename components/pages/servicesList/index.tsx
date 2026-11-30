"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Box } from "@mui/material";
import MainLayout from "@/app/mainLayout";
import { ServicesView } from "./ServicesView";
import { ServicesLoadingSkeleton } from "./sections/ServicesStates";

const ServicesContent = () => {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  const search = searchParams.get("search") ?? "";
  const city = searchParams.get("city") ?? undefined;
  const area = searchParams.get("area") ?? searchParams.get("locality") ?? undefined;

  return (
    <ServicesView
      initialCategory={category}
      initialSearch={search}
      initialCity={city}
      initialArea={area}
    />
  );
};

const ListOfServices = () => {
  return (
    <MainLayout>
      {/* The list's own skeleton, so the brief wait for the URL's filters looks like the list loading. */}
      <Suspense
        fallback={
          <Box sx={{ px: { xs: 1.5, sm: 2.5, md: 3, lg: 4 }, py: 3 }}>
            <ServicesLoadingSkeleton count={3} />
          </Box>
        }
      >
        <ServicesContent />
      </Suspense>
    </MainLayout>
  );
};

export default ListOfServices;
