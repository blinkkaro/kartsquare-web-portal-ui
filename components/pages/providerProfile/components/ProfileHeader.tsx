import React from "react";
import Image from "next/image";
import { Avatar, Box, Container, Typography } from "@mui/material";
import PlaceRoundedIcon from "@mui/icons-material/PlaceRounded";
import { COLORS } from "@/constants/colors";

interface ProfileHeaderProps {
  /** The page h1: the business name. */
  name: string;
  /** "Fitness & Sports in Jaipur" */
  headline: string;
  /** "by Ajay Khandelwal · @ajaykhandelwal" */
  byline: string;
  avatarSrc?: string;
  bannerSrc?: string;
  /** Small non-zero facts such as "2 services". Zeros are never shown. */
  chips: string[];
  /** Action buttons, shown under the title on phones. */
  actions?: React.ReactNode;
}

/** Cover, overlapping avatar, and the title on a white surface so it is readable on any photo. */
export default function ProfileHeader({
  name,
  headline,
  byline,
  avatarSrc,
  bannerSrc,
  chips,
  actions,
}: ProfileHeaderProps) {
  return (
    <Box
      sx={{ bgcolor: COLORS.WHITE, borderBottom: `1px solid ${COLORS.NEW_UI.CARD_BORDER_LIGHT}` }}
    >
      <Box
        sx={{
          position: "relative",
          height: { xs: 140, sm: 200, md: 240 },
          overflow: "hidden",
          background: `linear-gradient(135deg, ${COLORS.PURPLE_DEEP} 0%, ${COLORS.PURPLE_HOVER} 55%, ${COLORS.PRIMARY_PURPLE} 100%)`,
        }}
      >
        {bannerSrc && (
          <Image
            src={bannerSrc}
            alt=""
            fill
            priority
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
        )}
      </Box>
      <Container maxWidth="xl" sx={{ pb: { xs: 2.5, md: 3 } }}>
        <Box
          sx={{
            display: "flex",
            gap: { xs: 2, md: 3 },
            alignItems: { xs: "flex-start", md: "flex-end" },
            flexDirection: { xs: "column", sm: "row" },
            mt: { xs: -5, md: -6 },
          }}
        >
          <Avatar
            src={avatarSrc}
            alt={name}
            sx={{
              width: { xs: 88, md: 120 },
              height: { xs: 88, md: 120 },
              border: `4px solid ${COLORS.WHITE}`,
              boxShadow: COLORS.NEW_UI.CARD_SHADOW_HOVER_LIGHT,
              bgcolor: COLORS.PURPLE_ALPHA_10,
              color: COLORS.PRIMARY_PURPLE,
              fontSize: "2rem",
              fontWeight: 700,
            }}
          >
            {name.slice(0, 1).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0, pt: { sm: 7, md: 0 }, pb: { md: 0.5 } }}>
            <Typography
              component="h1"
              variant="h3"
              sx={{ color: COLORS.NEW_UI.INK, fontWeight: 700, textWrap: "balance" }}
            >
              {name}
            </Typography>
            <Box
              sx={{
                mt: 0.75,
                display: "flex",
                alignItems: "center",
                gap: 0.75,
                color: COLORS.PRIMARY_PURPLE,
                fontWeight: 600,
              }}
            >
              <PlaceRoundedIcon sx={{ fontSize: 18 }} />
              <Typography component="p" sx={{ fontWeight: 600 }}>
                {headline}
              </Typography>
            </Box>
            <Typography sx={{ mt: 0.5, fontSize: "0.9rem", color: COLORS.TEXT.SECONDARY_LIGHT }}>
              {byline}
            </Typography>
            {chips.length > 0 && (
              <Box
                component="ul"
                sx={{
                  listStyle: "none",
                  m: 0,
                  mt: 1.5,
                  p: 0,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                {chips.map((c) => (
                  <Box
                    key={c}
                    component="li"
                    sx={{
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 999,
                      bgcolor: COLORS.NEW_UI.SURFACE_SOFT_LIGHT,
                      border: `1px solid ${COLORS.NEW_UI.CARD_BORDER_LIGHT}`,
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: COLORS.NEW_UI.INK,
                    }}
                  >
                    {c}
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>
        {actions && <Box sx={{ display: { xs: "block", md: "none" }, mt: 2.5 }}>{actions}</Box>}
      </Container>
    </Box>
  );
}
