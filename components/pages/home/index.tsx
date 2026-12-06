"use client";
import React from "react";
import dynamic from "next/dynamic";
import { Box } from "@mui/material";
import { COLORS } from "@/constants/colors";
import NewHeroSection from "./sections/NewHeroSection";
import ServiceMarquee from "./sections/ServiceMarquee";
import { HomeLoadingBar } from "./sections/HomeLoading";
import NewCategoryGrid from "./sections/NewCategoryGrid";
import { HOME_GUTTER, HOME_MAX_WIDTH } from "./sections/shared";

// Everything below the first screen is its own chunk and its own Suspense boundary. It is still
// rendered on the server (the text, FAQ and links stay in the HTML for people and crawlers), but its
// code is not part of the first bundle, and React hydrates each section separately, in small
// interruptible pieces, instead of the whole page in one long task (Total Blocking Time on phones).
const NewTopPros = dynamic(() => import("./sections/NewTopPros"));
const NewDiscoverSection = dynamic(() => import("./sections/NewDiscoverSection"));
const NewPopularInArea = dynamic(() => import("./sections/NewPopularInArea"));
const PartnerBanner = dynamic(() => import("./sections/PartnerBanner"));
const AboutKartsquare = dynamic(() => import("./sections/AboutKartsquare"));
const LocalGuide = dynamic(() => import("./sections/LocalGuide"));
const PopularNeeds = dynamic(() => import("./sections/PopularNeeds"));
const FaqSection = dynamic(() => import("./sections/FaqSection"));

const GUTTER = HOME_GUTTER;

function HomeView() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column" }}>
      {/* Full-width violet hero band. It clips its own glows, so nothing can cause sideways scroll; the
          negative margin cancels the shell's 16px gap under the header. */}
      <Box
        sx={{
          mt: -2,
          position: "relative",
          color: COLORS.WHITE,
          background: `linear-gradient(135deg, ${COLORS.PURPLE_DEEP} 0%, ${COLORS.PURPLE_HOVER} 55%, ${COLORS.PRIMARY_PURPLE} 100%)`,
          overflow: "hidden",
        }}
      >
        <HomeLoadingBar />
        <Box sx={{ maxWidth: HOME_MAX_WIDTH, mx: "auto", width: "100%", px: GUTTER }}>
          <NewHeroSection />
          <ServiceMarquee />
        </Box>
      </Box>

      <Box
        sx={{
          maxWidth: HOME_MAX_WIDTH,
          mx: "auto",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          px: GUTTER,
          pt: { xs: 1, md: 2 },
          pb: 0,
          overflowX: "clip", // clip (not hidden) so position: sticky children keep working
        }}
      >
        <NewCategoryGrid />
      </Box>

      {/* A full-width violet band of its own: it draws itself and renders nothing when there is nothing to show. */}
      <NewTopPros />

      <Box
        sx={{
          maxWidth: HOME_MAX_WIDTH,
          mx: "auto",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          px: GUTTER,
          pt: 0,
          pb: 0,
          overflowX: "clip", // clip (not hidden) so position: sticky children keep working
        }}
      >
        <NewDiscoverSection />
        <NewPopularInArea />
        <PartnerBanner />
        <AboutKartsquare />
      </Box>

      {/* A full-width violet band of its own, like the hero and Top pros. */}
      <LocalGuide />

      <Box
        sx={{
          maxWidth: HOME_MAX_WIDTH,
          mx: "auto",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          px: GUTTER,
          pb: 4,
          overflowX: "clip",
        }}
      >
        <PopularNeeds />
        <FaqSection />
      </Box>
    </Box>
  );
}

export default HomeView;
