"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { clearSignOutReason } from "@/features/ui/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  registrationStepMap,
  UserRegisterSteps,
  getPathForScreen,
} from "@/types/resgistrationFlow";
import { AppUserType } from "@/services/auth/auth.interface";
import {
  isAccountOnlyPath,
  isBusinessOnlyPath,
  loginHref,
  safeNextPath,
} from "@/constants/authRoutes";
import { SETUP_DONE_KEY } from "@/lib/providerSetup";
import { secureStorage } from "./SecureStorage";

// Only rendered by this guard on auth/onboarding routes; the app-wide instance lives in app/providers.tsx.
const GlobalLoading = dynamic(() => import("@/components/common/Loader/GlobalLoading"));

// 1. Move static constants outside the component to avoid recreation on re-renders
const RESTRICTED_AUTH_PATHS = ["/login", "/signUp", "/forgotPassword", "/resetPassword"];

const ONBOARDING_PATHS = [
  "/emailVerfication",
  "/businessInfo",
  "/verifyDocuments",
  "/schedule",
  "/preferences",
  "/supplier/onboarding",
];

function isBlockingPath(pathname: string): boolean {
  return (
    RESTRICTED_AUTH_PATHS.some((path) => pathname.startsWith(path)) ||
    ONBOARDING_PATHS.some((path) => pathname.startsWith(path))
  );
}

export default function RegistrationGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  // 2. Only block first paint on auth/onboarding routes (already noindex'd — see
  // robots.txt). Every other route — marketing, store, services, blogs — must
  // render its real content on the server so crawlers and AI engines that don't
  // execute JS still see it. Blocking globally here previously meant every public
  // page's server HTML was just the "Hold on !!" loader.
  const [isChecking, setIsChecking] = useState(() => isBlockingPath(pathname));

  const {
    user,
    isAuthenticated: isAuthRedux,
    signOutReason,
  } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    // 3. All logic and localStorage access happens safely inside useEffect
    const checkAccess = () => {
      // Safely access storage here (guaranteed client-side)
      const token = secureStorage.getItem("token");
      const isAuthenticated = !!token || isAuthRedux;

      const isRestrictedPath = RESTRICTED_AUTH_PATHS.some((path) => pathname.startsWith(path));

      const isOnboardingPath = ONBOARDING_PATHS.some((path) => pathname.startsWith(path));

      // Re-arm the blocking loader on client-side navigation into an
      // auth/onboarding route (the initial-state check only covers first paint).
      if (isRestrictedPath || isOnboardingPath) {
        setIsChecking(true);
      }

      // --- UNAUTHENTICATED: public and auth pages are fine; account pages need a session ---
      if (!isAuthenticated) {
        if (isAccountOnlyPath(pathname)) {
          // A deliberate logout is already on its way to the page it chose: do not send it to /login.
          if (signOutReason === "user") {
            setIsChecking(false);
            return;
          }
          router.replace(loginHref({ next: pathname + window.location.search }));
          return;
        }
        // Landed on a public page: a deliberate logout is complete.
        if (signOutReason) dispatch(clearSignOutReason());
        setIsChecking(false);
        return;
      }

      // The setup hand-off flag only matters while the provider is still on /businessInfo.
      if (!pathname.startsWith("/businessInfo")) sessionStorage.removeItem(SETUP_DONE_KEY);

      // --- AUTHENTICATED: resolve registration state ---
      const registerStepFromStorage = secureStorage.getItem("register_step");
      const roleFromStorage = secureStorage.getItem("role");

      const currentRegisterStep =
        user?.register_step !== undefined && user?.register_step !== null
          ? user.register_step
          : registerStepFromStorage !== null && registerStepFromStorage !== undefined
            ? parseInt(registerStepFromStorage, 10)
            : null;

      const currentRole = (user?.role ?? roleFromStorage) as AppUserType | null;

      // Determine if onboarding is fully complete
      const isCompleted =
        currentRegisterStep !== null &&
        (currentRegisterStep === UserRegisterSteps.COMPLETED ||
          currentRegisterStep === UserRegisterSteps.PREFERENCES_ADDED ||
          (currentRole === AppUserType.SERVICE_PROVIDER &&
            currentRegisterStep === UserRegisterSteps.SCHEDULE_ADDED) ||
          (currentRole === AppUserType.SUPPLIER &&
            currentRegisterStep === UserRegisterSteps.SUPPLIER_KYC_SUBMITTED));

      // --- SCENARIO 1: Authenticated on a restricted auth page ---
      // Only redirect to home if registration is actually complete.
      // If it's incomplete, let them stay (e.g. /signUp during onboarding).
      if (isAuthenticated && isRestrictedPath) {
        if (isCompleted) {
          // Back to where they were sent from (an account page, a booking), or home.
          const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
          router.replace(next ?? "/");
          return;
        }
        // Not complete: allow them to proceed (e.g. complete /signUp)
        setIsChecking(false);
        return;
      }

      // Provider and supplier tools are not for customers.
      if (currentRole === AppUserType.CUSTOMER && isBusinessOnlyPath(pathname)) {
        router.replace("/");
        return;
      }

      // If data is missing, assume still loading — let them pass
      if (currentRegisterStep === null || !currentRole) {
        setIsChecking(false);
        return;
      }

      // If already completed but on onboarding paths, redirect to home
      if (isCompleted && isOnboardingPath) {
        // The one-page setup has just finished and is already moving the provider to the dashboard:
        // leave that navigation alone instead of sending them home.
        if (pathname.startsWith("/businessInfo") && sessionStorage.getItem(SETUP_DONE_KEY)) return;
        router.replace("/");
        return;
      }

      if (isCompleted) {
        setIsChecking(false);
        return;
      }

      // Determine where they SHOULD be
      const roleMap = registrationStepMap[currentRole];
      if (roleMap && currentRegisterStep !== UserRegisterSteps.ANONYMOUS) {
        const requiredScreen = roleMap[currentRegisterStep as UserRegisterSteps];

        if (requiredScreen) {
          const requiredPath = getPathForScreen(requiredScreen);
          const basePath = requiredPath.split("?")[0];

          // If a required path exists and we aren't there, redirect to enforce onboarding step
          if (requiredPath !== "/" && pathname !== basePath) {
            router.replace(requiredPath);
            return;
          }
        }
      }

      // If we made it here, the user is allowed to see the current page
      setIsChecking(false);
    };

    checkAccess();
  }, [isAuthRedux, pathname, router, user, signOutReason, dispatch]);

  // 4. Show nothing (or a spinner) while we are verifying where the user belongs
  if (isChecking) {
    return <GlobalLoading open={true} />;
  }

  return <>{children}</>;
}
