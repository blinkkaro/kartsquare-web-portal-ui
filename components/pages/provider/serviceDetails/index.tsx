"use client";
import React, { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { Alert, AlertTitle, Box, Container, useTheme, Divider } from "@mui/material";
import { Edit, Delete, Share } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { errorMessage } from "@/lib/http/errorMessage";
import { stripMarkdown } from "@/utils/plainText";
import CenteredLoader from "@/components/common/Loader/CenteredLoader";
import EmptyState from "@/components/common/EmptyState";
import MainLayout from "@/app/mainLayout";
import { useServiceDetails } from "@/hooks/useServiceDetails";
import { useGetReviews } from "@/hooks/useReview";
import CustomerServicePricing from "@/components/common/CustomerServicePricing";
import { review_type } from "@/services/providerDashboard/providerDashboard.interface";
import { useProfile, useUpdateShowNumber } from "@/hooks/useProfile";
import { SERVICE_FALLBACK_IMAGE } from "@/constants/media";
import { serviceModes } from "@/lib/serviceLocation";
import ServiceImageCarousel from "../../../ServiceImageCarousel";
import { COLORS } from "../../../../constants/colors";
import AddServiceDrawer from "../addService";
import { serviceListService } from "../../../../services/serviceList/serviceListService";
import ServiceDetailsBreadcrumb from "./ServiceDetailsBreadcrumb";
import ServiceDetailsHeader from "./ServiceDetailsHeader";
import ServiceDetailsInfo from "./ServiceDetailsInfo";
import ServiceDetailsGrid from "./ServiceDetailsGrid";
import ServiceLocation from "./ServiceLocation";
import ReviewsSection from "./ReviewsSection";
import DescriptionDrawer from "./DescriptionDialog";
import DeleteDialog from "./DeleteDialog";
import ShareDialog from "./ShareDialog";

// Map (Google Maps loader) in its own chunk; still server-rendered, so the page hydrates without waiting for it.
const ServiceDetailsMap = dynamic(() => import("../../map/components/ServiceDetailsMap"));

const ProviderServiceDetails = () => {
  const params = useParams();
  const router = useRouter();
  const serviceId = params.id as string;
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const queryClient = useQueryClient();
  const { data: profile } = useProfile();
  const { mutate: updateShowNumber } = useUpdateShowNumber();

  // State
  const [descriptionDrawerOpen, setDescriptionDrawerOpen] = useState(false);
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Use TanStack Query hooks - prevents duplicate API calls
  const { data: service, isLoading: loading } = useServiceDetails(serviceId);

  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    fetchNextPage,
    hasNextPage,
  } = useGetReviews(review_type.SERVICE, serviceId, 1);

  // Flatten reviews from all pages
  const reviews = useMemo(() => {
    return reviewsData?.pages.flatMap((page) => page.reviews) || [];
  }, [reviewsData]);

  const totalReviews = reviewsData?.pages[0]?.meta.total || 0;

  const handleLoadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const handleEdit = () => {
    setEditDrawerOpen(true);
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await serviceListService.deleteService(serviceId);
      // Invalidate queries after deletion
      queryClient.invalidateQueries({ queryKey: ["provider-services-list"] });
      router.push("/spr/servicesList");
    } catch (error) {
      toast.error(errorMessage(error, "Could not delete this service. Please try again."));
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleStatusToggle = async (newStatus: "ACTIVE" | "INACTIVE") => {
    try {
      setUpdatingStatus(true);
      await serviceListService.toggleServiceStatus(serviceId, newStatus);
      queryClient.invalidateQueries({
        queryKey: ["service-details", serviceId],
      });
      queryClient.invalidateQueries({ queryKey: ["provider-services-list"] });
    } catch (error) {
      toast.error(errorMessage(error, "Could not change this service's status. Please try again."));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleEditSuccess = () => {
    // Invalidate and refetch service details and list after edit
    queryClient.invalidateQueries({ queryKey: ["service-details", serviceId] });
    queryClient.invalidateQueries({ queryKey: ["provider-services-list"] });
  };

  if (loading) {
    return (
      <MainLayout>
        <CenteredLoader minHeight="var(--screen-min-h)" py={0} />
      </MainLayout>
    );
  }

  if (!service) {
    return (
      <MainLayout>
        <Box
          sx={{
            bgcolor: isDark ? COLORS.BACKGROUND.PRIMARY_DARK : COLORS.BACKGROUND.SECONDARY_LIGHT,
            minHeight: "var(--screen-min-h)",
          }}
        >
          <EmptyState titleKey="service_not_found" variant="notFound" minHeight="80vh" />
        </Box>
      </MainLayout>
    );
  }

  const images =
    service.image_urls && service.image_urls.length > 0
      ? service.image_urls
      : [SERVICE_FALLBACK_IMAGE];

  return (
    <MainLayout>
      <Box
        sx={{
          bgcolor: isDark ? COLORS.BACKGROUND.PRIMARY_DARK : COLORS.BACKGROUND.SECONDARY_LIGHT,
          minHeight: "var(--screen-min-h)",
          pt: { xs: 2, sm: 4, md: 10 },
          pb: { xs: 2, sm: 3, md: 4 },
          px: { xs: 1, sm: 2 },
        }}
      >
        <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
          {/* Breadcrumb */}
          <ServiceDetailsBreadcrumb serviceName={service.service_name} />

          {/* Main Content Grid - Responsive layout */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "1fr 1fr",
                lg: "1fr 1fr auto",
              },
              gap: { xs: 2, sm: 3, md: 4 },
              alignItems: "start",
            }}
          >
            <Box
              sx={{
                display: { xs: "contents", md: "block" },
                position: { xs: "static", md: "sticky" },
                top: { md: 80 },
                order: { md: 1 },
              }}
            >
              <Box sx={{ order: { xs: 2, md: "unset" }, width: "100%" }}>
                <ServiceImageCarousel images={images} serviceName={service.service_name} />
              </Box>
              <Box sx={{ py: 2, order: { xs: 3, md: "unset" }, width: "100%" }}>
                <CustomerServicePricing
                  pricingType={service.pricing_type}
                  priceCatalogUrls={service.price_catalog_url}
                  priceItems={service.price_items}
                  currency={service.currency}
                />
                <Box sx={{ mt: 2 }}>
                  {" "}
                  {service.service_address?.latitude && service.service_address?.longitude && (
                    <ServiceDetailsMap
                      latitude={service.service_address.latitude}
                      longitude={service.service_address.longitude}
                      providerName={service.business_name || ""}
                    />
                  )}
                </Box>
              </Box>
            </Box>

            {/* Middle Column - All Content */}
            <Box
              sx={{
                order: { xs: 1, md: 2 },
                bgcolor: isDark ? "rgba(255, 255, 255, 0.04)" : "white",
                borderRadius: "16px",
                p: { xs: 2, sm: 3 },
                border: `1px solid ${isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.04)"}`,
              }}
            >
              {/* Price and Category */}
              <Box sx={{ py: 2 }}>
                <ServiceDetailsHeader
                  price={service.price || 0}
                  currency={service.currency || "INR"}
                  categoryName={service.category_name || ""}
                  isPriceRequired={
                    service.pricing_type === "noPrice" ? false : service.is_price_required
                  }
                />
              </Box>

              <Divider sx={{ opacity: 0.6 }} />

              {/* Service Info */}
              <Box sx={{ py: 2 }}>
                <ServiceDetailsInfo
                  serviceName={service.service_name || ""}
                  serviceDesc={service.service_desc || ""}
                  status={service.status || "ACTIVE"}
                  createdAt={service.created_at}
                  onContinueReading={() => setDescriptionDrawerOpen(true)}
                  showContinueReading={!!(service.service_desc && service.service_desc.length > 50)}
                />
              </Box>

              <Divider sx={{ opacity: 0.6 }} />

              {service.status === "REJECTED" && (
                <Alert severity="error" sx={{ my: 1, borderRadius: 2 }}>
                  <AlertTitle>This service was not approved</AlertTitle>
                  {service.rejected_reason ? `Reason: ${service.rejected_reason}. ` : ""}
                  Edit the service to fix this; saving sends it for review again.
                </Alert>
              )}

              {/* Service Details Grid (Duration & Status) */}
              <Box sx={{ py: 1 }}>
                <ServiceDetailsGrid
                  hasServiceDuration={service.has_service_duration}
                  serviceDuration={service.service_duration || 0}
                  serviceStatus={service.status === "ACTIVE"}
                  onStatusToggle={handleStatusToggle}
                  isUpdating={updatingStatus}
                  status={service.status}
                  haveSlots={service.have_slots}
                  showNumber={profile?.show_number}
                  onShowNumberToggle={(checked) => updateShowNumber(checked)}
                />
              </Box>

              <Divider sx={{ opacity: 0.6 }} />

              {/* Service Location */}
              <Box sx={{ py: 2 }}>
                <ServiceLocation
                  address={{
                    address: service.service_address?.address || "",
                    building_no: service.service_address?.building_no || "",
                    floor: service.service_address?.floor || "",
                    landmark: service.service_address?.landmark || "",
                    city_town: service.service_address?.city_town || "",
                    state: service.service_address?.state || "",
                    country: service.service_address?.country || "",
                    pincode: service.service_address?.pincode || "",
                    latitude: service.service_address?.latitude || 0,
                    longitude: service.service_address?.longitude || 0,
                  }}
                  serviceModes={serviceModes(service)}
                  visitingCharge={service.visiting_charge}
                  visitingChargeTiers={service.visiting_charge_tiers}
                  serviceRadius={service.service_radius}
                />
              </Box>

              <Divider sx={{ opacity: 0.6 }} />

              {/* Reviews Section */}
              <Box sx={{ py: 2 }}>
                <ReviewsSection
                  reviews={reviews}
                  totalReviews={totalReviews}
                  avgRating={service.avg_service_rating}
                  reviewsLoading={reviewsLoading}
                  onLoadMore={handleLoadMore}
                  showLoadMore={hasNextPage || false}
                />
              </Box>
            </Box>

            {/* Right Column - Action Buttons - Mobile: Horizontal, Desktop: Vertical */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "row", lg: "column" },
                gap: { xs: 1, sm: 2 },
                justifyContent: { xs: "flex-start", lg: "flex-start" },
                order: { xs: 4, md: 3 },
                pt: { xs: 0, lg: 1 },
                mb: { xs: 2, lg: 0 },
              }}
            >
              <IconButton
                aria-label="Edit service"
                onClick={handleEdit}
                sx={{
                  bgcolor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.9)",
                  border: `1px solid ${isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)"}`,
                  color: isDark ? COLORS.TEXT.PRIMARY_DARK : COLORS.TEXT.PRIMARY_LIGHT,
                  "&:hover": {
                    bgcolor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 1)",
                  },
                  width: { xs: 40, sm: 44 },
                  height: { xs: 40, sm: 44 },
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
              <IconButton
                aria-label="Delete service"
                onClick={() => setDeleteDialogOpen(true)}
                sx={{
                  bgcolor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.9)",
                  border: `1px solid ${isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)"}`,
                  color: "error.main",
                  "&:hover": {
                    bgcolor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 1)",
                  },
                  width: { xs: 40, sm: 44 },
                  height: { xs: 40, sm: 44 },
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
              <IconButton
                aria-label="Share service"
                onClick={() => setShareDialogOpen(true)}
                sx={{
                  bgcolor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.9)",
                  border: `1px solid ${isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)"}`,
                  color: isDark ? COLORS.TEXT.PRIMARY_DARK : COLORS.TEXT.PRIMARY_LIGHT,
                  "&:hover": {
                    bgcolor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 1)",
                  },
                  width: { xs: 40, sm: 44 },
                  height: { xs: 40, sm: 44 },
                }}
              >
                <Share fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Description Dialog */}
      <DescriptionDrawer
        open={descriptionDrawerOpen}
        onClose={() => setDescriptionDrawerOpen(false)}
        description={stripMarkdown(service.service_desc)}
      />

      {/* Edit Service Drawer */}
      <AddServiceDrawer
        open={editDrawerOpen}
        onClose={() => setEditDrawerOpen(false)}
        onSuccess={handleEditSuccess}
        editService={service}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        serviceName={service.service_name}
        deleting={deleting}
      />

      {/* Share Dialog */}
      <ShareDialog
        open={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        serviceName={service.service_name}
        serviceId={service.service_id}
      />
    </MainLayout>
  );
};

export default ProviderServiceDetails;
