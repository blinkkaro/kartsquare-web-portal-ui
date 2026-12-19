"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { Provider } from "react-redux";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v14-appRouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { store } from "@/store/store";
import { createCustomTheme } from "@/utils/theme";
import { useAppSelector } from "@/store/hooks";
import { TranslationProvider } from "@/features/i18n/TranslationContext";
import RegistrationGuard from "@/helper/RegistrationGuard";
import { SocketProvider } from "@/contexts/SocketContext";
import { useHydrateStore } from "@/hooks/useHydrateStore";
import { useSessionSync } from "@/hooks/useSessionSync";
import NativeBridge from "@/components/common/NativeBridge";
import GlobalLoading from "@/components/common/Loader/GlobalLoading";
import NavigationProgress from "@/components/common/Loader/NavigationProgress";
import OfflineScreen from "@/components/common/OfflineScreen";
import LocationPrompt from "@/components/common/LocationPrompt";
import { onSessionEnd } from "@/utils/auth";

function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const mode = useAppSelector((state) => state.ui.mode);

  // Hydrate store from localStorage on mount
  useHydrateStore();
  // Keep every open tab on the same session (sign-out / sign-in elsewhere).
  useSessionSync();

  const theme = useMemo(() => createCustomTheme(mode), [mode]);

  // Sync mode with document body attribute for global CSS
  useEffect(() => {
    document.body.setAttribute("data-theme", mode);
  }, [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            refetchOnMount: false, // Don't refetch on mount if data exists
            refetchOnReconnect: true, // Refetch on reconnect
            // Retry once on network/5xx errors only. A 4xx (incl. 429 "too
            // many requests") won't succeed on an immediate retry, and retrying
            // a 429 only spends more of the rate limit.
            retry: (failureCount, error) => {
              const status = (error as { response?: { status?: number } })?.response?.status;
              if (status && status >= 400 && status < 500) return false;
              return failureCount < 1;
            },
            staleTime: 2 * 60 * 1000, // Data is fresh for 2 minutes
            gcTime: 5 * 60 * 1000, // Cache data for 5 minutes (formerly cacheTime)
          },
          mutations: {
            retry: 1,
          },
        },
      }),
  );

  // Signing out (by any path) drops every cached query, so the next person on this browser sees none of
  // the previous person's data.
  useEffect(() => onSessionEnd(() => queryClient.clear()), [queryClient]);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppRouterCacheProvider>
          <TranslationProvider>
            <SocketProvider>
              <ThemeWrapper>
                <Toaster position="top-right" toastOptions={{ style: { fontFamily: "inherit" } }} />
                <NativeBridge />
                {/* Suspense: it reads search params, which must not opt static pages out of prerendering. */}
                <Suspense fallback={null}>
                  <NavigationProgress />
                </Suspense>
                <GlobalLoading />
                <OfflineScreen />
                <LocationPrompt />
                <RegistrationGuard>{children}</RegistrationGuard>
              </ThemeWrapper>
            </SocketProvider>
          </TranslationProvider>
        </AppRouterCacheProvider>
      </QueryClientProvider>
    </Provider>
  );
}
