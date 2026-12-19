"use client";

import React, { useState, useEffect, useRef } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import LogoLoader from "@/components/common/Loader/LogoLoader";
import { useSupplierQuotations } from "@/hooks/useSupplierQuotations";
import { COLORS } from "@/constants/colors";
import SupplierQuotationDetailsModal from "@/components/common/supplierQuotations/SupplierQuotationDetailsModal";
import { type SupplierQuotation } from "@/services/supplierDashboard/supplierDashoard.interface";
import OrderContent from "./components/OrderContent";
import OrderHeader from "./components/OrderHeader";

const SupplierOrderPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isTablet = useMediaQuery(theme.breakpoints.down("lg"));
  const isDark = theme.palette.mode === "dark";

  const [viewMode, setViewMode] = useState<"grid" | "list">(isMobile ? "grid" : "list");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedQuotation, setSelectedQuotation] = useState<SupplierQuotation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useSupplierQuotations(
    {
      search: searchQuery,
      limit: 10,
    },
  );

  const quotations = data?.pages.flatMap((page) => page.quotations) ?? [];

  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loaderRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      {
        root: null,
        rootMargin: "100px",
        threshold: 0.1,
      },
    );

    observer.observe(loaderRef.current);

    return () => {
      if (loaderRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps -- legacy, kept as is to avoid changing behaviour; fix in its own PR
        observer.unobserve(loaderRef.current);
      }
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRowClick = async (quotation: SupplierQuotation) => {
    setSelectedQuotation(quotation);
    setIsModalOpen(true);
  };

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        bgcolor: isDark ? COLORS.BACKGROUND.SECONDARY_DARK : COLORS.BACKGROUND.SECONDARY_LIGHT,
        minHeight: "var(--screen-min-h)",
      }}
    >
      <OrderHeader
        onSearch={setSearchQuery}
        viewMode={viewMode}
        onViewChange={setViewMode}
        isMobile={isMobile}
        totalCount={data?.pages[0]?.pagination?.total || 0}
      />

      <OrderContent
        isLoading={isLoading}
        quotations={quotations}
        viewMode={viewMode}
        isMobile={isMobile}
        isTablet={isTablet}
        onRowClick={handleRowClick}
      />

      {/* Intersection Observer Target */}
      <Box
        ref={loaderRef}
        sx={{
          display: "flex",
          justifyContent: "center",
          py: 4,
          visibility: hasNextPage ? "visible" : "hidden",
        }}
      >
        {isFetchingNextPage && <LogoLoader size={24} />}
      </Box>

      <SupplierQuotationDetailsModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        enquiry={selectedQuotation}
      />
    </Box>
  );
};

export default SupplierOrderPage;
