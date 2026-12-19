"use client";
import React from "react";
import {
  Avatar,
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Chip,
  Divider,
  useTheme,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import DirectionsRoundedIcon from "@mui/icons-material/DirectionsRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { stripMarkdown } from "@/utils/plainText";
import { COLORS } from "@/constants/colors";
import { type EnrichedServiceItem } from "../servicesSampleData";

interface ServiceQuickViewDrawerProps {
  open: boolean;
  onClose: () => void;
  service: EnrichedServiceItem | null;
  /** Open the service details page. */
  onViewService: (service: EnrichedServiceItem) => void;
  /** Open the provider's profile (from their picture). */
  onViewProvider: (service: EnrichedServiceItem) => void;
}

export default function ServiceQuickViewDrawer({
  open,
  onClose,
  service,
  onViewService,
  onViewProvider,
}: ServiceQuickViewDrawerProps) {
  const theme = useTheme();
  const dark = theme.palette.mode === "dark";

  if (!service) return null;

  const displayName =
    service.business_name || service.service_name || service.provider_name || "Service Expert";
  const categoryLabel = Array.isArray(service.category_name)
    ? service.category_name[0]
    : service.category_name || "Service";
  // avg_service_rating defaults to 4.00 in the DB: a rating only counts with reviews.
  const reviewCount = Number(service.review_count) || 0;
  const hasReviews = reviewCount > 0;
  const ratingNum = Number(service.avg_service_rating) || 0;

  const primaryImg =
    Array.isArray(service.image_urls) && service.image_urls.length > 0
      ? service.image_urls[0]
      : typeof service.image_urls === "string"
        ? (service.image_urls as string)
        : service.provider_image_url ||
          "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80";

  // Real data only — no placeholder city or phone number.
  const locCity = service.service_address?.city_town?.trim() || "";
  const locArea = service.area_name?.trim() || "";
  const locText = [locArea, locCity && locCity !== locArea ? locCity : ""]
    .filter(Boolean)
    .join(", ");
  const phone = service.provider_phone_number?.trim() || "";
  const whatsappDigits = (
    service.provider_whatsapp_number
      ? `${service.provider_whatsapp_country_code ?? ""}${service.provider_whatsapp_number}`
      : phone
  ).replace(/\D/g, "");
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hi ${displayName}, I found your listing on Kartsquare for ${categoryLabel} services and would like an enquiry.`,
      )}`
    : "";

  const recentWorks = service.recent_works || [];
  const subServices =
    service.sub_services ||
    (Array.isArray(service.sub_category_name) ? service.sub_category_name : []) ||
    [];

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 460, md: 500 },
          bgcolor: "background.paper",
          backgroundImage: "none",
        },
      }}
    >
      <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Header Hero Image */}
        <Box
          sx={{
            position: "relative",
            height: 180,
            bgcolor: dark ? "#1c1924" : "#f0ecf6",
            overflow: "hidden",
          }}
        >
          <Box
            component="img"
            src={primaryImg}
            alt={displayName}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
          {/* Overlay */}
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 60%, rgba(0,0,0,0.4) 100%)",
            }}
          />

          {/* Close button */}
          <IconButton
            onClick={onClose}
            sx={{
              position: "absolute",
              top: "calc(12px + var(--safe-top))",
              right: 12,
              bgcolor: "rgba(0,0,0,0.5)",
              color: "#fff",
              "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
            }}
          >
            <CloseRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>

          {/* Quick badge on hero */}
          <Box
            sx={{
              position: "absolute",
              bottom: 14,
              left: 18,
              right: 18,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                  px: 1,
                  py: 0.25,
                  borderRadius: "999px",
                  bgcolor: "rgba(255,255,255,0.92)",
                  color: "#166534",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  mb: 0.5,
                }}
              >
                <CheckCircleRoundedIcon sx={{ fontSize: 13, color: "#16a34a" }} />
                Kartsquare partner
              </Box>
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.2,
                }}
              >
                {displayName}
              </Typography>
            </Box>

            {service.price && (
              <Box
                sx={{
                  textAlign: "right",
                  bgcolor: "rgba(0,0,0,0.6)",
                  px: 1.25,
                  py: 0.5,
                  borderRadius: "8px",
                }}
              >
                <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: "0.68rem" }}>
                  Starting from
                </Typography>
                <Typography sx={{ color: "#fff", fontSize: "1.1rem", fontWeight: 700 }}>
                  ₹{service.price}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>

        {/* Scrollable Content */}
        <Box sx={{ flex: 1, overflowY: "auto", p: { xs: 2.5, sm: 3 } }}>
          {/* Rating, Reviews & Area (real data only) */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2, flexWrap: "wrap" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
              <StarRoundedIcon sx={{ color: COLORS.NEW_UI.STAR_AMBER, fontSize: 20 }} />
              {hasReviews ? (
                <>
                  <Typography sx={{ fontSize: "0.92rem", fontWeight: 700, color: "text.primary" }}>
                    {ratingNum.toFixed(1)}
                  </Typography>
                  <Typography sx={{ fontSize: "0.82rem", color: "text.secondary" }}>
                    ({reviewCount} review{reviewCount === 1 ? "" : "s"})
                  </Typography>
                </>
              ) : (
                <Typography sx={{ fontSize: "0.84rem", color: "text.secondary" }}>
                  New · No reviews yet
                </Typography>
              )}
            </Box>
            {locText && (
              <>
                <Typography sx={{ color: "text.secondary" }}>·</Typography>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 0.4, color: "text.secondary" }}
                >
                  <PlaceRoundedIcon sx={{ fontSize: 16 }} />
                  <Typography sx={{ fontSize: "0.84rem" }}>{locText}</Typography>
                </Box>
              </>
            )}
          </Box>

          {/* Quick Connect Action Buttons — only for contact details the provider gave */}
          {(whatsappUrl || phone) && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: whatsappUrl && phone ? "1fr 1fr" : "1fr",
                gap: 1.25,
                mb: 3,
              }}
            >
              {whatsappUrl && (
                <Button
                  component="a"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  startIcon={<WhatsAppIcon sx={{ fontSize: 18 }} />}
                  sx={{
                    bgcolor: COLORS.NEW_UI.WHATSAPP,
                    color: COLORS.WHITE,
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    borderRadius: "10px",
                    py: 1,
                    boxShadow: "none",
                    textTransform: "none",
                    "&:hover": { bgcolor: COLORS.NEW_UI.WHATSAPP_HOVER },
                  }}
                >
                  WhatsApp
                </Button>
              )}
              {phone && (
                <Button
                  component="a"
                  href={`tel:${phone}`}
                  variant="outlined"
                  startIcon={<CallRoundedIcon sx={{ fontSize: 18 }} />}
                  sx={{
                    borderColor: dark ? COLORS.NEW_UI.OUTLINE_DARK : COLORS.NEW_UI.OUTLINE_LIGHT,
                    color: "text.primary",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    borderRadius: "10px",
                    py: 1,
                    textTransform: "none",
                    "&:hover": {
                      borderColor: COLORS.PRIMARY_PURPLE,
                      color: COLORS.PRIMARY_PURPLE,
                    },
                  }}
                >
                  Call Provider
                </Button>
              )}
            </Box>
          )}

          {/* Directions in Google Maps: from the user's location when shared, else Maps' own */}
          {service.directions_url && (
            <Button
              fullWidth
              component="a"
              href={service.directions_url}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              startIcon={<DirectionsRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                mb: 3,
                borderColor: dark ? COLORS.NEW_UI.OUTLINE_DARK : COLORS.NEW_UI.OUTLINE_LIGHT,
                color: "text.primary",
                fontWeight: 700,
                fontSize: "0.85rem",
                borderRadius: "10px",
                py: 1,
                textTransform: "none",
                "&:hover": { borderColor: COLORS.PRIMARY_PURPLE, color: COLORS.PRIMARY_PURPLE },
              }}
            >
              Get directions
            </Button>
          )}

          <Divider sx={{ my: 2.5 }} />

          {/* About / Description */}
          {service.service_desc && (
            <Box sx={{ mb: 3 }}>
              <Typography
                sx={{ fontSize: "0.92rem", fontWeight: 700, color: "text.primary", mb: 0.75 }}
              >
                About this professional
              </Typography>
              <Typography sx={{ fontSize: "0.86rem", color: "text.secondary", lineHeight: 1.6 }}>
                {stripMarkdown(service.service_desc)}
              </Typography>
            </Box>
          )}

          {/* Services & Specializations */}
          {subServices.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography
                sx={{ fontSize: "0.92rem", fontWeight: 700, color: "text.primary", mb: 1.25 }}
              >
                Specialized in
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {subServices.map((sub, i) => (
                  <Chip
                    key={i}
                    label={sub}
                    size="small"
                    sx={{
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      bgcolor: dark ? "rgba(130,72,247,0.12)" : COLORS.PURPLE_ALPHA_10,
                      color: dark ? "#d6b8ff" : COLORS.PRIMARY_PURPLE,
                      borderRadius: "6px",
                      py: 0.5,
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Recent Work Portfolio */}
          {recentWorks.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography
                sx={{ fontSize: "0.92rem", fontWeight: 700, color: "text.primary", mb: 1.25 }}
              >
                Recent work & projects
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                {recentWorks.map((work) => (
                  <Box
                    key={work.id}
                    sx={{
                      display: "flex",
                      gap: 1.5,
                      p: 1.25,
                      borderRadius: "10px",
                      bgcolor: dark ? "rgba(255,255,255,0.03)" : "#f8f6fb",
                      border: "1px solid",
                      borderColor: dark ? "rgba(255,255,255,0.06)" : "#ede8f4",
                    }}
                  >
                    <Box
                      sx={{
                        position: "relative",
                        width: 70,
                        height: 70,
                        borderRadius: "8px",
                        overflow: "hidden",
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        component="img"
                        src={work.image}
                        alt={work.title}
                        sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      {work.type === "reel" && (
                        <Box
                          sx={{
                            position: "absolute",
                            inset: 0,
                            bgcolor: "rgba(0,0,0,0.35)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <PlayArrowRoundedIcon sx={{ color: "#fff", fontSize: 20 }} />
                        </Box>
                      )}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        sx={{ fontSize: "0.84rem", fontWeight: 700, color: "text.primary" }}
                      >
                        {work.title}
                      </Typography>
                      {work.caption && (
                        <Typography
                          sx={{
                            fontSize: "0.76rem",
                            color: "text.secondary",
                            mt: 0.3,
                            lineHeight: 1.4,
                          }}
                        >
                          {work.caption}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>

        {/* Sticky Drawer Footer */}
        <Box
          sx={{
            p: 2,
            borderTop: "1px solid",
            borderColor: dark ? "rgba(255,255,255,0.08)" : "#ede9f2",
            bgcolor: "background.paper",
            display: "flex",
            gap: 1.5,
          }}
        >
          <Button
            fullWidth
            variant="contained"
            onClick={() => {
              onClose();
              onViewService(service);
            }}
            sx={{
              bgcolor: COLORS.PRIMARY_PURPLE,
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.88rem",
              borderRadius: "10px",
              py: 1.1,
              textTransform: "none",
              boxShadow: "none",
              "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
            }}
          >
            View details
          </Button>
          {service.provider_id && (
            <Button
              variant="outlined"
              onClick={() => {
                onClose();
                onViewProvider(service);
              }}
              aria-label={`View ${service.provider_name || displayName}'s profile`}
              startIcon={
                <Avatar
                  src={service.provider_image_url || undefined}
                  alt={service.provider_name || displayName}
                  sx={{ width: 22, height: 22, fontSize: "0.72rem", fontWeight: 700 }}
                >
                  {(service.provider_name || displayName).charAt(0).toUpperCase()}
                </Avatar>
              }
              sx={{
                borderColor: COLORS.PRIMARY_PURPLE,
                color: COLORS.PRIMARY_PURPLE,
                fontWeight: 700,
                fontSize: "0.88rem",
                borderRadius: "10px",
                py: 1.1,
                px: 2,
                textTransform: "none",
                whiteSpace: "nowrap",
                "&:hover": { bgcolor: COLORS.PURPLE_ALPHA_10 },
              }}
            >
              Provider
            </Button>
          )}
        </Box>
      </Box>
    </Drawer>
  );
}
