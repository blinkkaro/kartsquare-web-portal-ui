"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import { COLORS } from "@/constants/colors";
import { useAppDispatch } from "@/store/hooks";
import { setAiOpen } from "@/features/ui/uiSlice";
import { useAILocation } from "@/components/common/Ai/useAILocation";
import { PANEL_PX, Section, SectionTitle } from "./shared";

interface Faq {
  q: string;
  /** Plain text: also used for the FAQPage structured data, so keep it factual. */
  a: string;
  /** Optional in-page action shown under the answer */
  action?: "list-business" | "ask-ai";
}

// Every answer describes behaviour the product has today. Deliberately absent: payment
// terms, warranties, refunds, police/background checks, insurance - none are backed by data.
const faqs = (city: string): Faq[] => [
  {
    q: "What is Kartsquare?",
    a: "Kartsquare is a marketplace that connects you with local service providers and suppliers. You describe what you need, compare providers near you, and contact them directly.",
  },
  {
    q: `How do I find an AC repair, plumber or electrician in ${city}?`,
    a: `Type what you need the way you would say it, in English, Hindi or Hinglish, for example "AC repair", "plumber near me" or "AC thanda nahi kar raha". Kartsquare works out the service and shows providers listed in ${city}. You can also browse by category. If nobody offers it in your area, you will see that clearly instead of unrelated results.`,
    action: "ask-ai",
  },
  {
    q: "How do ratings and reviews work?",
    a: "A rating is shown only when a service has real customer reviews. If a provider has no reviews yet, you will see “No reviews yet” instead of a made-up score.",
  },
  {
    q: "How do I contact a provider?",
    a: "Open the provider's profile. Where the provider has shared a phone or WhatsApp number you can call or message them directly from the listing.",
  },
  {
    q: "What should I tell a provider in my first message?",
    a: "What is wrong, where you are, when suits you and a photo if you can take one. Add the brand and model of any appliance or device. Ask whether there is a visiting charge before anyone comes over.",
  },
  {
    q: `When should I get my AC serviced in ${city}?`,
    a: "Before the summer rush, ideally in February or March. AC makers recommend servicing before the hot season, and booking early is easier than finding a slot once the heat has arrived.",
  },
  {
    q: "Does Kartsquare decide the price?",
    a: "No. Each provider quotes for your job. Ask for the quote in writing, with parts and labour named, and agree it before work starts.",
  },
  {
    q: "I offer a service. How do I list my business?",
    a: "Choose “List your business”, create your provider profile and add your services. Once a listing is approved it becomes visible to customers searching in your city.",
    action: "list-business",
  },
];

export default function FaqSection() {
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";
  const router = useRouter();
  const dispatch = useAppDispatch();
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { location } = useAILocation();
  const [open, setOpen] = useState<number | false>(0);
  const items = faqs(location.city ?? "your area");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <Section id="faq" sx={{ pt: { xs: 3, md: 5 }, pb: { xs: 2, md: 4 } }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0, 340px) minmax(0, 1fr)" },
          gap: { xs: 2, md: 6 },
          alignItems: "start",
        }}
      >
        {/* heading + help card */}
        <Box sx={{ position: { md: "sticky" }, top: { md: 96 }, pl: PANEL_PX }}>
          <SectionTitle subtitle="Quick answers about finding, comparing and contacting providers.">
            Frequently asked questions
          </SectionTitle>

          <Box
            sx={{
              display: { xs: "none", md: "block" },
              mt: 2.5,
              p: 2,
              borderRadius: 4,
              bgcolor: dark ? "rgba(130,72,247,0.10)" : COLORS.PURPLE_ALPHA_04,
            }}
          >
            <Typography sx={{ fontWeight: 700, fontSize: "0.95rem" }}>
              Still have a question?
            </Typography>
            <Typography sx={{ fontSize: "0.8rem", color: "text.secondary", mt: 0.25, mb: 1.25 }}>
              Ask Kart AI — it replies in your language.
            </Typography>
            <Button
              variant="contained"
              disableElevation
              startIcon={<AutoAwesomeRoundedIcon />}
              onClick={() => dispatch(setAiOpen(true))}
              sx={{
                minHeight: 44,
                borderRadius: 3,
                textTransform: "none",
                fontWeight: 700,
                bgcolor: COLORS.PRIMARY_PURPLE,
                "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
              }}
            >
              Ask Kart AI
            </Button>
          </Box>
        </Box>

        {/* accordion list */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
          {items.map((f, i) => {
            const on = open === i;
            return (
              <Accordion
                key={f.q}
                expanded={on}
                onChange={(_, exp) => setOpen(exp ? i : false)}
                disableGutters
                elevation={0}
                square
                slotProps={{ transition: { timeout: reduce ? 0 : 280 } }}
                sx={{
                  borderRadius: "16px !important",
                  bgcolor: on
                    ? dark
                      ? "rgba(130,72,247,0.10)"
                      : COLORS.PURPLE_ALPHA_10
                    : dark
                      ? "background.paper"
                      : COLORS.BACKGROUND.PAPER_LIGHT,
                  overflow: "hidden",
                  transition: reduce ? "none" : "background-color 200ms ease",
                  "&::before": { display: "none" },
                }}
              >
                <AccordionSummary
                  id={`faq-h-${i}`}
                  aria-controls={`faq-p-${i}`}
                  expandIcon={
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: on ? "#fff" : COLORS.PRIMARY_PURPLE,
                        bgcolor: on ? COLORS.PRIMARY_PURPLE : COLORS.PURPLE_ALPHA_10,
                        transition: reduce
                          ? "none"
                          : "background-color 200ms ease, color 200ms ease",
                      }}
                    >
                      <AddRoundedIcon sx={{ fontSize: 20 }} />
                    </Box>
                  }
                  sx={{
                    minHeight: 56,
                    px: { xs: 1.5, sm: 2 },
                    "& .MuiAccordionSummary-content": { my: 1.25 },
                    // + turns into an × when open
                    "& .MuiAccordionSummary-expandIconWrapper.Mui-expanded": {
                      transform: "rotate(45deg)",
                    },
                    "& .MuiAccordionSummary-expandIconWrapper": {
                      transition: reduce ? "none" : "transform 250ms ease",
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: { xs: "0.88rem", md: "1rem" },
                      pr: 1,
                      wordBreak: "break-word",
                    }}
                  >
                    {f.q}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ px: { xs: 1.5, sm: 2 }, pt: 0, pb: 2 }}>
                  <Typography
                    sx={{
                      fontSize: { xs: "0.82rem", md: "0.92rem" },
                      color: dark ? "text.secondary" : "#30263E",
                      lineHeight: 1.65,
                    }}
                  >
                    {f.a}
                  </Typography>
                  {f.action === "list-business" && (
                    <Button
                      onClick={() => router.push("/business-listing")}
                      sx={{
                        mt: 1,
                        minHeight: 44,
                        px: 0,
                        textTransform: "none",
                        fontWeight: 700,
                        color: dark ? "#d6b8ff" : COLORS.PRIMARY_PURPLE,
                      }}
                    >
                      List your business →
                    </Button>
                  )}
                  {f.action === "ask-ai" && (
                    <Button
                      onClick={() => dispatch(setAiOpen(true))}
                      startIcon={<AutoAwesomeRoundedIcon />}
                      sx={{
                        mt: 1,
                        minHeight: 44,
                        px: 0,
                        textTransform: "none",
                        fontWeight: 700,
                        color: dark ? "#d6b8ff" : COLORS.PRIMARY_PURPLE,
                      }}
                    >
                      Try it with Kart AI
                    </Button>
                  )}
                </AccordionDetails>
              </Accordion>
            );
          })}

          {/* mobile help card (desktop has it beside the heading) */}
          <Box
            sx={{
              display: { xs: "flex", md: "none" },
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              mt: 1,
              p: 1.75,
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: dark ? "rgba(130,72,247,0.10)" : COLORS.PURPLE_ALPHA_04,
            }}
          >
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: "0.92rem" }}>
                Still have a question?
              </Typography>
              <Typography sx={{ fontSize: "0.76rem", color: "text.secondary" }}>
                Ask Kart AI in your language.
              </Typography>
            </Box>
            <Button
              variant="contained"
              disableElevation
              onClick={() => dispatch(setAiOpen(true))}
              sx={{
                minHeight: 44,
                px: 2,
                flexShrink: 0,
                borderRadius: 3,
                textTransform: "none",
                fontWeight: 700,
                bgcolor: COLORS.PRIMARY_PURPLE,
                "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
              }}
            >
              Ask Kart AI
            </Button>
          </Box>
        </Box>
      </Box>
    </Section>
  );
}
