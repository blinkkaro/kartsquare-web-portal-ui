"use client";
import React from "react";
import Link from "next/link";
import { Box, Typography } from "@mui/material";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import StorefrontRoundedIcon from "@mui/icons-material/StorefrontRounded";
import PhotoLibraryRoundedIcon from "@mui/icons-material/PhotoLibraryRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { COLORS } from "@/constants/colors";
import CountUp from "./CountUp";
import { HOME_GUTTER, HOME_MAX_WIDTH } from "@/components/pages/home/sections/shared";
import {
  AUDIENCE,
  DEFINITION,
  FAQ,
  PLANS,
  PRICE_TABLE,
  PRICING_UPDATED_LABEL,
  STEPS,
  type Plan,
} from "./content";

const EASE = [0.22, 1, 0.36, 1] as const;
const BAND = { xs: 6, md: 8 }; // 48 / 64 px between sections, as in the reference
const CARD_BG = COLORS.NEW_UI.SURFACE_SOFT_LIGHT;
const INK = COLORS.NEW_UI.INK;
const MUTED = COLORS.TEXT.SECONDARY_LIGHT;

const FEATURES = [
  {
    icon: StorefrontRoundedIcon,
    title: "Public profile",
    body: "A page for your business that customers can open and share.",
  },
  {
    icon: PhotoLibraryRoundedIcon,
    title: "Photos and reels",
    body: "Show your real work, before and after.",
  },
  {
    icon: ForumRoundedIcon,
    title: "Enquiries",
    body: "Requests from people nearby arrive in your dashboard.",
  },
  {
    icon: EventAvailableRoundedIcon,
    title: "Bookings and schedule",
    body: "Manage jobs and set your working hours.",
  },
  {
    icon: InsightsRoundedIcon,
    title: "Analytics",
    body: "See how your profile is doing over time.",
  },
  {
    icon: AutoAwesomeRoundedIcon,
    title: "Kart AI search",
    body: "Customers describe a need in plain words and see matching providers.",
  },
] as const;

const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};
const still: Variants = { hidden: { opacity: 1 }, show: { opacity: 1 } };

const capsLabel = {
  fontSize: "0.75rem",
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
} as const;

const pill = {
  minHeight: 48,
  px: 3,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 1,
  borderRadius: 999,
  fontSize: "0.95rem",
  fontWeight: 600,
  textDecoration: "none",
  transition: "background-color 160ms ease, transform 120ms ease",
  "&:active": { transform: "scale(0.97)" },
  "&:focus-visible": { outline: `2px solid ${COLORS.PRIMARY_PURPLE}`, outlineOffset: 3 },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    "&:active": { transform: "none" },
  },
} as const;

function SectionHead({ label, title, sub }: { label: string; title: string; sub?: string }) {
  return (
    <Box sx={{ mb: { xs: 3, md: 5 }, maxWidth: 720 }}>
      <Typography sx={{ ...capsLabel, color: COLORS.PRIMARY_PURPLE }}>{label}</Typography>
      <Typography component="h2" variant="h3" sx={{ mt: 1, color: INK, textWrap: "balance" }}>
        {title}
      </Typography>
      {sub && (
        <Typography sx={{ mt: 1.5, fontSize: "1rem", lineHeight: 1.6, color: MUTED }}>
          {sub}
        </Typography>
      )}
    </Box>
  );
}

function PlanCard({ plan, variants }: { plan: Plan; variants: Variants }) {
  const dark = plan.featured;
  const sub = dark ? "rgba(255,255,255,0.78)" : MUTED;
  return (
    <Box
      component={motion.div}
      variants={variants}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      sx={{
        display: "flex",
        flexDirection: "column",
        p: { xs: 3, md: 4 },
        borderRadius: 3,
        bgcolor: dark ? COLORS.PURPLE_DEEP : CARD_BG,
        color: dark ? COLORS.WHITE : INK,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
          minHeight: 28,
        }}
      >
        <Typography
          component="h3"
          sx={{ fontSize: "1.5rem", fontWeight: 600, letterSpacing: "-0.01em" }}
        >
          {plan.name}
        </Typography>
        {plan.badge && (
          <Box
            sx={{
              ...capsLabel,
              fontSize: "0.6875rem",
              px: 1.25,
              py: 0.5,
              borderRadius: 999,
              bgcolor: dark ? "rgba(255,255,255,0.16)" : COLORS.PURPLE_ALPHA_10,
              color: dark ? COLORS.WHITE : COLORS.PRIMARY_PURPLE,
              whiteSpace: "nowrap",
            }}
          >
            {plan.badge}
          </Box>
        )}
      </Box>
      <Typography sx={{ mt: 1, fontSize: "0.92rem", color: sub }}>{plan.tagline}</Typography>

      <Box sx={{ mt: 4, display: "flex", alignItems: "baseline", gap: 1, flexWrap: "wrap" }}>
        <Typography
          component="p"
          sx={{
            fontSize: { xs: "2.5rem", md: "3rem" },
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: "-0.01em",
          }}
        >
          <CountUp value={plan.amount} />
        </Typography>
        <Typography component="span" sx={{ fontSize: "0.92rem", color: sub }}>
          {plan.unit}
        </Typography>
      </Box>
      <Typography sx={{ mt: 1, fontSize: "0.85rem", color: sub }}>{plan.note}</Typography>

      <Box
        component={Link}
        href="/business-listing"
        sx={{
          ...pill,
          mt: 3,
          bgcolor: dark ? COLORS.WHITE : INK,
          color: dark ? COLORS.PURPLE_DEEP : COLORS.WHITE,
          "&:hover": { bgcolor: dark ? COLORS.NEW_UI.EDITORIAL_TINT : COLORS.PRIMARY_PURPLE },
        }}
      >
        {plan.cta}
        <ArrowOutwardRoundedIcon sx={{ fontSize: 18 }} />
      </Box>

      <Box
        component="ul"
        sx={{
          listStyle: "none",
          m: 0,
          mt: 4,
          p: 0,
          pt: 3,
          borderTop: `1px solid ${dark ? "rgba(255,255,255,0.2)" : COLORS.NEW_UI.DIVIDER_LIGHT}`,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        {plan.perks.map((p) => (
          <Box
            key={p}
            component="li"
            sx={{ display: "flex", gap: 1.25, alignItems: "flex-start", fontSize: "0.92rem" }}
          >
            <CheckRoundedIcon
              sx={{
                fontSize: 18,
                mt: "2px",
                flexShrink: 0,
                color: dark ? COLORS.NEW_UI.EDITORIAL_LILAC : COLORS.PRIMARY_PURPLE,
              }}
            />
            {p}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default function PricingView() {
  const reduce = useReducedMotion();
  const item = reduce ? still : rise;
  const inView = {
    initial: "hidden",
    whileInView: "show",
    viewport: { once: true, margin: "-80px" },
  } as const;
  const wrap = { maxWidth: HOME_MAX_WIDTH, mx: "auto", width: "100%", px: HOME_GUTTER } as const;
  const gridCols = (cols: object) => ({
    display: "grid",
    gridTemplateColumns: cols,
    gap: { xs: 2, md: 3 },
  });

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        bgcolor: COLORS.NEW_UI.PAGE_BG_LIGHT,
        overflowX: "clip",
      }}
    >
      {/* Hero: oversized headline on the page canvas */}
      <Box sx={{ ...wrap, pt: { xs: 5, md: 10 }, pb: { xs: 5, md: 8 } }}>
        <Box
          component={motion.div}
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
          sx={{ maxWidth: 1000 }}
        >
          <Typography sx={{ ...capsLabel, color: COLORS.PRIMARY_PURPLE }}>
            Plans and pricing
          </Typography>
          <Typography
            component="h1"
            variant="h1"
            sx={{
              mt: 2,
              color: INK,
              textWrap: "balance",
              fontSize: { xs: "2.5rem", sm: "3.5rem", md: "4.5rem" },
              lineHeight: 1.05,
            }}
          >
            List your business in Jaipur. First month free.
          </Typography>
          <Typography
            sx={{
              mt: 3,
              maxWidth: 620,
              fontSize: { xs: "1.05rem", md: "1.2rem" },
              lineHeight: 1.6,
              color: MUTED,
            }}
          >
            After the free month, ₹6,000 covers three months. Listing your business on the platform
            is ₹1,000. No other price is listed here.
          </Typography>
          <Box
            sx={{ mt: 4, display: "flex", gap: 1.5, flexDirection: { xs: "column", sm: "row" } }}
          >
            <Box
              component={Link}
              href="/business-listing"
              sx={{
                ...pill,
                bgcolor: COLORS.PRIMARY_PURPLE,
                color: COLORS.WHITE,
                "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
              }}
            >
              Start free month
            </Box>
            <Box
              component="a"
              href="#plans"
              sx={{
                ...pill,
                bgcolor: COLORS.PURPLE_ALPHA_10,
                color: COLORS.PRIMARY_PURPLE,
                "&:hover": { bgcolor: COLORS.PURPLE_ALPHA_20 },
              }}
            >
              Compare plans
            </Box>
          </Box>
          <Typography sx={{ mt: 2.5, fontSize: "0.8rem", color: MUTED }}>
            Prices last updated {PRICING_UPDATED_LABEL}.
          </Typography>
        </Box>
      </Box>

      {/* Plans */}
      <Box id="plans" sx={{ ...wrap, pb: BAND }}>
        <Box
          component={motion.div}
          variants={group}
          {...inView}
          sx={{
            ...gridCols({ xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" }),
            alignItems: "stretch",
          }}
        >
          {PLANS.map((p) => (
            <PlanCard key={p.id} plan={p} variants={item} />
          ))}
        </Box>
      </Box>

      {/* Definition: a self-contained answer block */}
      <Box sx={{ ...wrap, pb: BAND }}>
        <Box
          component={motion.div}
          variants={item}
          {...inView}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 5fr) minmax(0, 7fr)" },
            gap: { xs: 2, md: 8 },
          }}
        >
          <Box>
            <Typography sx={{ ...capsLabel, color: COLORS.PRIMARY_PURPLE }}>In short</Typography>
            <Typography component="h2" variant="h3" sx={{ mt: 1, color: INK, textWrap: "balance" }}>
              {DEFINITION.q}
            </Typography>
          </Box>
          <Typography
            sx={{ fontSize: { xs: "1rem", md: "1.125rem" }, lineHeight: 1.8, color: MUTED }}
          >
            {DEFINITION.a}
          </Typography>
        </Box>
      </Box>

      {/* Price table */}
      <Box sx={{ ...wrap, pb: BAND }}>
        <SectionHead
          label="Compare"
          title="What you pay, at a glance"
          sub="Three prices. The per-month figure is the plan price divided by the months it covers."
        />
        <Box sx={{ overflowX: "auto", borderRadius: 3, bgcolor: CARD_BG }}>
          <Box
            component="table"
            sx={{ width: "100%", minWidth: 520, borderCollapse: "collapse", textAlign: "left" }}
          >
            <caption
              style={{
                position: "absolute",
                width: 1,
                height: 1,
                overflow: "hidden",
                clip: "rect(0 0 0 0)",
              }}
            >
              Kartsquare plan prices in Indian rupees
            </caption>
            <Box component="thead">
              <Box component="tr" sx={{ borderBottom: `1px solid ${COLORS.NEW_UI.DIVIDER_LIGHT}` }}>
                {["Plan", "Price", "Covers", "Per month"].map((h) => (
                  <Box
                    key={h}
                    component="th"
                    scope="col"
                    sx={{ ...capsLabel, color: MUTED, p: { xs: 2, md: 3 } }}
                  >
                    {h}
                  </Box>
                ))}
              </Box>
            </Box>
            <Box component="tbody">
              {PRICE_TABLE.map((r, i) => (
                <Box
                  key={r.plan}
                  component="tr"
                  sx={{
                    borderBottom:
                      i < PRICE_TABLE.length - 1
                        ? `1px solid ${COLORS.NEW_UI.DIVIDER_LIGHT}`
                        : "none",
                  }}
                >
                  <Box
                    component="th"
                    scope="row"
                    sx={{ p: { xs: 2, md: 3 }, fontWeight: 600, color: INK }}
                  >
                    {r.plan}
                  </Box>
                  <Box
                    component="td"
                    sx={{
                      p: { xs: 2, md: 3 },
                      fontWeight: 600,
                      color: INK,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {r.price}
                  </Box>
                  <Box component="td" sx={{ p: { xs: 2, md: 3 }, color: MUTED }}>
                    {r.covers}
                  </Box>
                  <Box
                    component="td"
                    sx={{ p: { xs: 2, md: 3 }, color: MUTED, fontVariantNumeric: "tabular-nums" }}
                  >
                    {r.monthly}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Features */}
      <Box sx={{ ...wrap, pb: BAND }}>
        <SectionHead
          label="What you get"
          title="Tools to run your listing"
          sub="Built for providers and suppliers on Kartsquare."
        />
        <Box
          component={motion.div}
          variants={group}
          {...inView}
          sx={gridCols({
            xs: "minmax(0, 1fr)",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(3, minmax(0, 1fr))",
          })}
        >
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Box
              key={title}
              component={motion.div}
              variants={item}
              sx={{ p: 3, borderRadius: 3, bgcolor: CARD_BG }}
            >
              <Icon sx={{ color: COLORS.PRIMARY_PURPLE, fontSize: 28 }} />
              <Typography
                component="h3"
                sx={{ mt: 2, fontSize: "1.125rem", fontWeight: 600, color: INK }}
              >
                {title}
              </Typography>
              <Typography sx={{ mt: 0.75, fontSize: "0.92rem", lineHeight: 1.6, color: MUTED }}>
                {body}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Who it is for */}
      <Box sx={{ ...wrap, pb: BAND }}>
        <SectionHead
          label="Who it is for"
          title="Made for local businesses in Jaipur"
          sub="If customers search for what you do, a listing helps them find you."
        />
        <Box
          component={motion.ul}
          variants={group}
          {...inView}
          sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", gap: 1.5 }}
        >
          {AUDIENCE.map((a) => (
            <Box
              key={a}
              component={motion.li}
              variants={item}
              sx={{
                px: 2.5,
                py: 1.25,
                borderRadius: 999,
                bgcolor: COLORS.PURPLE_ALPHA_10,
                color: COLORS.PRIMARY_PURPLE,
                fontWeight: 600,
                fontSize: "0.95rem",
              }}
            >
              {a}
            </Box>
          ))}
        </Box>
      </Box>

      {/* Steps */}
      <Box sx={{ ...wrap, pb: BAND }}>
        <SectionHead label="Get started" title="Live in three steps" />
        <Box
          component={motion.ol}
          variants={group}
          {...inView}
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            ...gridCols({ xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" }),
          }}
        >
          {STEPS.map((s, i) => (
            <Box
              key={s.title}
              component={motion.li}
              variants={item}
              sx={{ p: 3, borderRadius: 3, bgcolor: CARD_BG }}
            >
              <Typography
                sx={{
                  fontSize: "2.5rem",
                  fontWeight: 700,
                  lineHeight: 1,
                  color: COLORS.PRIMARY_PURPLE,
                }}
              >
                {i + 1}
              </Typography>
              <Typography
                component="h3"
                sx={{ mt: 2, fontSize: "1.25rem", fontWeight: 600, color: INK }}
              >
                {s.title}
              </Typography>
              <Typography sx={{ mt: 0.75, fontSize: "0.92rem", lineHeight: 1.6, color: MUTED }}>
                {s.body}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* FAQ: question headings, short answers */}
      <Box sx={{ ...wrap, pb: BAND }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 4fr) minmax(0, 8fr)" },
            gap: { xs: 3, md: 8 },
          }}
        >
          <SectionHead label="Questions" title="Pricing, answered" />
          <Box component={motion.div} variants={group} {...inView}>
            {FAQ.map((f) => (
              <Box
                key={f.q}
                component={motion.div}
                variants={item}
                sx={{ py: 3, borderTop: `1px solid ${COLORS.NEW_UI.DIVIDER_LIGHT}` }}
              >
                <Typography
                  component="h3"
                  sx={{ fontSize: "1.125rem", fontWeight: 600, color: INK }}
                >
                  {f.q}
                </Typography>
                <Typography sx={{ mt: 1, fontSize: "0.98rem", lineHeight: 1.7, color: MUTED }}>
                  {f.a}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Closing band */}
      <Box sx={{ ...wrap, pb: { xs: 5, md: 10 } }}>
        <Box
          component={motion.div}
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: EASE }}
          sx={{
            borderRadius: 3,
            bgcolor: COLORS.PURPLE_DEEP,
            color: COLORS.WHITE,
            px: { xs: 3, md: 8 },
            py: { xs: 5, md: 8 },
          }}
        >
          <Typography
            component="h2"
            variant="h2"
            sx={{ color: COLORS.WHITE, maxWidth: 720, textWrap: "balance" }}
          >
            Ready to list your business?
          </Typography>
          <Typography sx={{ mt: 2, color: "rgba(255,255,255,0.78)", fontSize: "1.05rem" }}>
            Your first month is free.
          </Typography>
          <Box
            sx={{ mt: 4, display: "flex", gap: 1.5, flexDirection: { xs: "column", sm: "row" } }}
          >
            <Box
              component={Link}
              href="/business-listing"
              sx={{
                ...pill,
                bgcolor: COLORS.WHITE,
                color: COLORS.PURPLE_DEEP,
                "&:hover": { bgcolor: COLORS.NEW_UI.EDITORIAL_TINT },
              }}
            >
              Start free month
            </Box>
            <Box
              component={Link}
              href="/contact-us"
              sx={{
                ...pill,
                color: COLORS.WHITE,
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.35)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
              }}
            >
              Talk to us
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
