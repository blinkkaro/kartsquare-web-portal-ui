"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import NextLink from "next/link";
import { ContentCopy, Facebook, Twitter, WhatsApp, Email } from "@mui/icons-material";
import {
  Alert,
  Box,
  Container,
  Grid,
  Menu,
  MenuItem,
  Paper,
  Snackbar,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import CenteredLoader from "@/components/common/Loader/CenteredLoader";
import { stripMarkdown } from "@/utils/plainText";
import { COLORS } from "@/constants/colors";
import { buildAnswer, buildFaq, profileHeadline, type FactsInput } from "@/lib/profileFacts";
import {
  useProviderProfileByUsername,
  useFollowProvider,
  useProviderReels,
  useProviderPosts,
} from "@/hooks/useProviderProfile";
import { useTranslate } from "@/hooks/useTranslate";
import ServiceCard from "@/components/ServiceCard";
import PostFeedGrid from "@/components/pages/myAccount/components/post/PostFeedGrid";
import ReelFeedGrid from "@/components/pages/myAccount/components/post/ReelFeedGrid";
import ProfileProducts from "../../common/ProfileDrawer/components/ProfileProducts";
import { type Posts } from "@/services/post/postInterfaces";
import { type Service } from "@/services/serviceList/listInteraface";
import { AppUserType } from "@/services/auth/auth.interface";
import {
  type ISupplierProfile,
  type ProviderProfileByUsernameResponse,
} from "@/services/profile/profileInterface";
import ProviderReviews from "./components/ProviderReviews";
import ProfileNotFound from "./components/ProfileNotFound";
import ContactUsSection from "./components/ContactUsSection";
import ProfileHeader from "./components/ProfileHeader";
import ProfileSection from "./components/ProfileSection";
import ProfileFaq from "./components/ProfileFaq";
import ProfileActions from "./components/ProfileActions";
import MobileActionBar from "./components/MobileActionBar";

// Map (Google Maps loader) in its own chunk; still server-rendered, so the page hydrates without waiting for it.
const ProviderMapSection = dynamic(() => import("./components/ProviderMapSection"));

// Opened on demand: loaded after the page instead of in its first bundle.
const ReelViewModal = dynamic(
  () => import("@/components/pages/myAccount/components/post/ReelViewModal"),
  { ssr: false },
);

interface ProviderProfilePageProps {
  username: string;
  /** Server-fetched public copy, so the profile is in the HTML. */
  initialProfile?: ProviderProfileByUsernameResponse;
}

type WorkTab = "posts" | "reels";

const INK = COLORS.NEW_UI.INK;
const MUTED = COLORS.TEXT.SECONDARY_LIGHT;
const card = {
  p: { xs: 2, md: 3 },
  borderRadius: 3,
  border: `1px solid ${COLORS.NEW_UI.CARD_BORDER_LIGHT}`,
  bgcolor: COLORS.WHITE,
  boxShadow: COLORS.NEW_UI.CARD_SHADOW_LIGHT,
} as const;

const ProviderProfilePage: React.FC<ProviderProfilePageProps> = ({ username, initialProfile }) => {
  const { t } = useTranslate();
  const [workTab, setWorkTab] = useState<WorkTab>("posts");
  const [shareMenuAnchor, setShareMenuAnchor] = useState<null | HTMLElement>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const {
    data: profileData,
    isLoading,
    error,
  } = useProviderProfileByUsername(username, initialProfile);

  const profile = profileData?.profile;
  const isSupplier = profile?.role === AppUserType.SUPPLIER;

  const {
    data: reelsData,
    isLoading: reelsLoading,
    fetchNextPage: fetchNextReels,
    hasNextPage: hasNextReels,
    isFetchingNextPage: isFetchingNextReels,
  } = useProviderReels(profile?.id || "");
  const { data: postsData, isLoading: postsLoading } = useProviderPosts(profile?.id || "");

  const services = profileData && "services" in profileData ? profileData.services : [];
  const profilePosts = profileData && "posts" in profileData ? profileData.posts : [];
  const fetchedPosts = postsData?.pages.flatMap((page) => page.posts) || [];
  const posts = fetchedPosts.length > 0 ? fetchedPosts : profilePosts;
  const products = profileData && "products" in profileData ? profileData.products : [];

  const followMutation = useFollowProvider(profile?.id || "");

  const [isReelModalOpen, setIsReelModalOpen] = useState(false);
  const [selectedReelIndex, setSelectedReelIndex] = useState(0);
  const allReels = reelsData?.pages.flatMap((page) => page.posts) || [];

  const handleShareClick = (event: React.MouseEvent<HTMLElement>) =>
    setShareMenuAnchor(event.currentTarget);
  const handleShareClose = () => setShareMenuAnchor(null);
  const getProfileUrl = () =>
    typeof window !== "undefined" ? `${window.location.origin}/in/${username}` : "";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getProfileUrl());
      setSnackbarMessage(t("copiedToClipboard") || "Link copied to clipboard!");
    } catch {
      setSnackbarMessage(t("copyFailed") || "Failed to copy link");
    }
    setSnackbarOpen(true);
    handleShareClose();
  };

  const handleSocialShare = (platform: string, label: string) => {
    const url = encodeURIComponent(getProfileUrl());
    const text = encodeURIComponent(`Check out ${label} on kartsquare!`);
    const targets: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      whatsapp: `https://wa.me/?text=${text}%20${url}`,
      email: `mailto:?subject=${encodeURIComponent("Check out this profile")}&body=${text}%20${url}`,
    };
    if (targets[platform]) window.open(targets[platform], "_blank", "width=600,height=400");
    handleShareClose();
  };

  const transformedPosts: Posts[] = posts.map((post) => ({
    ...post,
    media_urls: Array.isArray(post.media_urls) ? post.media_urls[0] : post.media_urls,
  }));

  if (isLoading) return <CenteredLoader minHeight="60vh" />;
  if (!profile || (error && !initialProfile)) return <ProfileNotFound />;

  // ---- what to say about this business, from real fields only ----
  const person = `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim();
  const supplier = isSupplier ? (profile as ISupplierProfile) : undefined;
  const name = supplier
    ? supplier.store_name || supplier.business_name || person || username
    : profile.seo_h1?.trim() || profile.business_name?.trim() || person || username;
  const addr = profile.default_address;
  const facts: FactsInput = {
    name,
    ownerName: !supplier && person ? person : undefined,
    city: addr?.city_town || undefined,
    state: addr?.state || undefined,
    bio: profile.bio || undefined,
    isSupplier,
    services: (supplier ? [] : services).map((s: Service) => ({
      name: s.business_name && s.service_name ? s.service_name : s.service_name || s.business_name,
      category: s.category_name?.[0],
      hasPrice: typeof s.price === "number" && s.price > 0 && s.pricing_type !== "noPrice",
    })),
  };
  const headline = profileHeadline(facts);
  const byline =
    !supplier && person && person !== name ? `by ${person} · @${username}` : `@${username}`;
  const answer = buildAnswer(facts);
  const bioText = stripMarkdown(profile.bio || supplier?.description || "");
  const faq = buildFaq(facts);

  // ---- contact: the number is shown only when the API says the provider opted in ----
  const phoneDigits = `${profile.country_code ?? ""}${profile.phone_number ?? ""}`.replace(
    /\D/g,
    "",
  );
  const showNumber = profile.show_number === true && phoneDigits.length > 0;
  const phone = showNumber ? `+${phoneDigits}` : undefined;
  const whatsappHref = showNumber ? `https://wa.me/${phoneDigits}` : undefined;
  const lat = addr?.latitude;
  const lng = addr?.longitude;
  const directionsHref =
    typeof lat === "number" && typeof lng === "number"
      ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
      : undefined;
  const locationString = addr
    ? [addr.building_no, addr.address, addr.city_town, addr.pincode, addr.state, addr.country]
        .filter(Boolean)
        .join(", ")
    : profile.country || "";

  const servicesCount = supplier ? supplier.products_count || 0 : profile.services_count || 0;
  const postsCount = Number(profile.total_posts) || 0;
  const reelsCount = profile.total_reels || 0;
  const chips = [
    servicesCount > 0
      ? `${servicesCount} ${supplier ? "products" : servicesCount === 1 ? "service" : "services"}`
      : "",
    postsCount > 0 ? `${postsCount} ${postsCount === 1 ? "post" : "posts"}` : "",
    reelsCount > 0 ? `${reelsCount} ${reelsCount === 1 ? "reel" : "reels"}` : "",
    (profile.followers_count || 0) > 0 ? `${profile.followers_count} followers` : "",
  ].filter(Boolean);

  const hasWork = transformedPosts.length > 0 || reelsCount > 0;
  const activeWorkTab: WorkTab = workTab === "reels" && reelsCount === 0 ? "posts" : workTab;
  const hasReviews = (profile.total_reviews ?? 0) > 0;

  const actions = (
    <ProfileActions
      onShare={handleShareClick}
      directionsHref={directionsHref}
      phone={phone}
      whatsappHref={whatsappHref}
    />
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: COLORS.NEW_UI.PAGE_BG_LIGHT, pb: { xs: 11, md: 0 } }}>
      <ProfileHeader
        name={name}
        headline={headline}
        byline={byline}
        avatarSrc={supplier ? supplier.logo_url : profile.profile_pic}
        bannerSrc={profile.banner_image}
        chips={chips}
        actions={actions}
      />

      <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
        <Grid container spacing={{ xs: 3, md: 4 }}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 4, md: 6 } }}>
              <ProfileSection id="about" title={`About ${name}`}>
                <Paper elevation={0} sx={card}>
                  <Typography
                    sx={{ fontSize: { xs: "1.05rem", md: "1.15rem" }, lineHeight: 1.7, color: INK }}
                  >
                    {answer}
                  </Typography>
                  {bioText && (
                    <Typography
                      sx={{ mt: 2, lineHeight: 1.8, color: MUTED, whiteSpace: "pre-line" }}
                    >
                      {bioText}
                    </Typography>
                  )}
                </Paper>
              </ProfileSection>

              {supplier ? (
                <ProfileSection id="products" title="Products" sub={`What ${name} sells.`}>
                  <ProfileProducts products={products} isLoading={isLoading} />
                </ProfileSection>
              ) : (
                services.length > 0 && (
                  <ProfileSection id="services" title="Services" sub={`What ${name} offers.`}>
                    <Grid container spacing={2}>
                      {services.map((service: Service, index: number) => (
                        <Grid size={{ xs: 12, sm: 6 }} key={`${service.service_id}-${index}`}>
                          <ServiceCard service={service} />
                        </Grid>
                      ))}
                    </Grid>
                  </ProfileSection>
                )
              )}

              {hasWork && (
                <ProfileSection
                  id="work"
                  title="Work and updates"
                  sub="Photos and reels from the business."
                >
                  <Tabs
                    value={activeWorkTab}
                    onChange={(_, v: WorkTab) => setWorkTab(v)}
                    aria-label="Work and updates"
                    sx={{
                      mb: 2,
                      minHeight: 44,
                      "& .MuiTabs-indicator": { bgcolor: COLORS.PRIMARY_PURPLE },
                    }}
                  >
                    {transformedPosts.length > 0 && (
                      <Tab
                        value="posts"
                        label={`Posts${postsCount ? ` (${postsCount})` : ""}`}
                        sx={{ textTransform: "none", fontWeight: 600, minHeight: 44 }}
                      />
                    )}
                    {reelsCount > 0 && (
                      <Tab
                        value="reels"
                        label={`Reels (${reelsCount})`}
                        sx={{ textTransform: "none", fontWeight: 600, minHeight: 44 }}
                      />
                    )}
                  </Tabs>
                  {activeWorkTab === "posts" && transformedPosts.length > 0 && (
                    <PostFeedGrid
                      posts={transformedPosts}
                      isLoading={postsLoading}
                      fetchNextPage={() => {}}
                      hasNextPage={false}
                      isFetchingNextPage={false}
                      onPostClick={() => {}}
                    />
                  )}
                  {activeWorkTab === "reels" && (
                    <ReelFeedGrid
                      reels={allReels}
                      isLoading={reelsLoading}
                      fetchNextPage={fetchNextReels}
                      hasNextPage={hasNextReels ?? false}
                      isFetchingNextPage={isFetchingNextReels}
                      onReelClick={(_: Posts, index: number) => {
                        setSelectedReelIndex(index);
                        setIsReelModalOpen(true);
                      }}
                    />
                  )}
                </ProfileSection>
              )}

              <ProfileSection
                id="location"
                title="Location"
                sub={facts.city ? `Find ${name} in ${facts.city}.` : undefined}
              >
                <Paper elevation={0} sx={{ ...card, overflow: "hidden" }}>
                  {locationString && (
                    <Typography sx={{ mb: 2, color: INK, fontWeight: 500 }}>
                      {locationString}
                    </Typography>
                  )}
                  <ProviderMapSection
                    latitude={lat}
                    longitude={lng}
                    providerImage={profile.profile_pic}
                    address={locationString}
                  />
                </Paper>
              </ProfileSection>

              {hasReviews && (
                <ProfileSection id="reviews" title={`Reviews of ${name}`}>
                  <ProviderReviews providerId={profile.id || ""} providerName={name} hideTitle />
                </ProfileSection>
              )}

              {faq.length > 0 && (
                <ProfileSection id="questions" title={`Questions about ${name}`}>
                  <ProfileFaq items={faq} />
                </ProfileSection>
              )}

              <ProfileSection
                id="enquiry"
                title="Send an enquiry"
                sub="Tell the business what you need."
              >
                <Paper elevation={0} sx={card}>
                  <ContactUsSection profile={profile} />
                </Paper>
              </ProfileSection>

              <Typography sx={{ color: MUTED }}>
                Looking for something else?{" "}
                <Box
                  component={NextLink}
                  href="/explore-services"
                  sx={{ color: COLORS.PRIMARY_PURPLE, fontWeight: 600 }}
                >
                  Explore more services{facts.city ? ` in ${facts.city}` : ""}
                </Box>
              </Typography>
            </Box>
          </Grid>

          {/* Desktop: one sticky card with the same actions the phone gets in its header and bottom bar */}
          <Grid size={{ xs: 12, md: 4 }} sx={{ display: { xs: "none", md: "block" } }}>
            <Paper elevation={0} sx={{ ...card, position: "sticky", top: 100 }}>
              <Typography component="p" sx={{ fontSize: "1.15rem", fontWeight: 700, color: INK }}>
                Contact {name}
              </Typography>
              <Typography sx={{ mt: 0.5, mb: 2, fontSize: "0.92rem", color: MUTED }}>
                {headline}
              </Typography>
              {actions}
              {(profile.id || "") !== "" && (
                <Box
                  component="button"
                  type="button"
                  onClick={() => followMutation.mutate(profile.is_following || false)}
                  disabled={followMutation.isPending}
                  sx={{
                    mt: 2,
                    width: "100%",
                    minHeight: 44,
                    borderRadius: 999,
                    border: `1px solid ${COLORS.NEW_UI.OUTLINE_LIGHT}`,
                    bgcolor: "transparent",
                    color: INK,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    "&:hover": { bgcolor: COLORS.PURPLE_ALPHA_04 },
                    "&:disabled": { opacity: 0.5 },
                  }}
                >
                  {profile.is_following ? "Following" : "Follow"}
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>

      <MobileActionBar>
        <ProfileActions
          fill
          onShare={handleShareClick}
          directionsHref={directionsHref}
          phone={phone}
          whatsappHref={whatsappHref}
        />
      </MobileActionBar>

      <Menu
        anchorEl={shareMenuAnchor}
        open={Boolean(shareMenuAnchor)}
        onClose={handleShareClose}
        slotProps={{ paper: { sx: { minWidth: 220, mt: 1, borderRadius: 2 } } }}
      >
        <MenuItem onClick={handleCopyLink}>
          <ContentCopy sx={{ mr: 2, fontSize: 20 }} />
          {t("copyLink") || "Copy Link"}
        </MenuItem>
        <MenuItem onClick={() => handleSocialShare("whatsapp", name)}>
          <WhatsApp sx={{ mr: 2, fontSize: 20, color: COLORS.SUCCESS_GREEN }} />
          {t("shareOnWhatsApp") || "Share on WhatsApp"}
        </MenuItem>
        <MenuItem onClick={() => handleSocialShare("facebook", name)}>
          <Facebook sx={{ mr: 2, fontSize: 20, color: COLORS.PRIMARY_BLUE }} />
          {t("shareOnFacebook") || "Share on Facebook"}
        </MenuItem>
        <MenuItem onClick={() => handleSocialShare("twitter", name)}>
          <Twitter sx={{ mr: 2, fontSize: 20, color: COLORS.PRIMARY_BLUE }} />
          {t("shareOnTwitter") || "Share on Twitter"}
        </MenuItem>
        <MenuItem onClick={() => handleSocialShare("email", name)}>
          <Email sx={{ mr: 2, fontSize: 20 }} />
          {t("shareViaEmail") || "Share via Email"}
        </MenuItem>
      </Menu>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>

      <ReelViewModal
        open={isReelModalOpen}
        onClose={() => setIsReelModalOpen(false)}
        reels={allReels}
        initialIndex={selectedReelIndex}
        fetchNextPage={fetchNextReels}
        hasNextPage={hasNextReels}
        isFetchingNextPage={isFetchingNextReels}
      />
    </Box>
  );
};

export default ProviderProfilePage;
