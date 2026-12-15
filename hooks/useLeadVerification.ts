import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { freeLeadService } from "@/services/auth/freeLead.service";
import { type IFreeLeadParams } from "@/services/auth/auth.interface";

/** The backend sends one code per number per minute (lead_otp_cooldown). */
export const LEAD_OTP_RESEND_SECONDS = 60;

interface SentCode {
  params: IFreeLeadParams;
  leadId: string;
  sentAt: number;
}

const sameNumber = (a: IFreeLeadParams, b: IFreeLeadParams) =>
  a.whatsapp_number === b.whatsapp_number && a.whatsapp_country_code === b.whatsapp_country_code;

interface ApiError {
  message?: string;
  response?: { data?: { message?: string }; status?: number };
}

export const useLeadVerification = (leadId?: string | null) => {
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentSourceType, setCurrentSourceType] = useState<string>("SERVICE_PROVIDER");
  // The last number a code went to, so the code screen can show it, time the resend, and reopen
  // for that number instead of asking the backend again inside its one-minute window (429).
  const [sentCode, setSentCode] = useState<SentCode | null>(null);
  const router = useRouter();

  const getRoleFromSourceType = (sourceType: string) => {
    return sourceType === "SUPPLIER" ? "supplier" : "service_provider";
  };

  const checkUserMutation = useMutation({
    mutationFn: (params: IFreeLeadParams) => {
      setCurrentSourceType(params.source_type);
      return freeLeadService.applyForFreeListing(params);
    },
    onSuccess: (response, variables) => {
      if (response?.bus_lead_id) {
        sessionStorage.setItem("bus_lead_id", response.bus_lead_id);
      }

      const role = getRoleFromSourceType(variables.source_type);

      if (response.status !== "VERIFIED") {
        setSentCode({ params: variables, leadId: response.bus_lead_id, sentAt: Date.now() });
        setVerificationId(response.bus_lead_id);
        setIsOtpOpen(true);
      } else {
        if (response.isRegistered) {
          router.push(`/login?role=${role}`);
        } else {
          router.push(`/signUp?role=${role}`);
        }
      }
    },
    onError: (err: ApiError, variables) => {
      // A code already went to this number within the minute: go back to it, no error.
      // (A resend refused while the code screen is open falls through and shows the message.)
      if (
        err.response?.status === 429 &&
        !isOtpOpen &&
        sentCode &&
        sameNumber(sentCode.params, variables)
      ) {
        setVerificationId(sentCode.leadId);
        setIsOtpOpen(true);
        return;
      }
      console.error("Check user error:", err);
      const errorMessage = err.response?.data?.message || err.message || "Something went wrong";
      setError(errorMessage);
      toast.error(errorMessage);
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: ({ id, otp }: { id: string; otp: string }) => freeLeadService.verifyNumber(id, otp),
    onSuccess: (isVerified) => {
      if (isVerified) {
        setIsOtpOpen(false);
        toast.success("Verification successful");
        const role = getRoleFromSourceType(currentSourceType);
        router.push(`/signUp?role=${role}`);
      }
    },
    onError: (err: ApiError) => {
      console.error("Verification error:", err);
      const errorMessage = err.response?.data?.message || err.message || "Verification failed";
      setError(errorMessage);
      toast.error(errorMessage);
    },
  });

  /* Removed getNumberMutation */
  const leadDetailsQuery = useQuery({
    queryKey: ["leadDetails", leadId],
    queryFn: () => freeLeadService.getNumber(leadId!),
    enabled: !!leadId,
    // A 404 means the lead id is not valid: no point retrying. Any other failure (rate limit, a restart, a dropped
    // connection) is temporary, so try again a couple of times before giving up.
    retry: (failureCount, error) => {
      const status = (error as { response?: { status?: number } })?.response?.status;
      return status !== 404 && failureCount < 2;
    },
    retryDelay: (attempt) => 1500 * (attempt + 1),
  });

  const handleCheckUser = (params: IFreeLeadParams) => {
    setError(null);
    const waitingOnCode =
      sentCode &&
      sameNumber(sentCode.params, params) &&
      Date.now() - sentCode.sentAt < LEAD_OTP_RESEND_SECONDS * 1000;
    if (waitingOnCode) {
      setVerificationId(sentCode.leadId);
      setIsOtpOpen(true);
      return;
    }
    checkUserMutation.mutate(params);
  };

  const handleResendOtp = () => {
    if (!sentCode) return;
    setError(null);
    checkUserMutation.mutate(sentCode.params);
  };

  const handleVerifyOtp = (otp: string) => {
    if (!verificationId) return;
    setError(null);
    verifyOtpMutation.mutate({ id: verificationId, otp });
  };

  const closeOtpModal = () => {
    setIsOtpOpen(false);
    setVerificationId(null);
    setError(null);
  };

  return {
    loading: checkUserMutation.isPending || verifyOtpMutation.isPending,
    resending: checkUserMutation.isPending,
    sentTo: sentCode
      ? `${sentCode.params.whatsapp_country_code} ${sentCode.params.whatsapp_number}`
      : null,
    sentAt: sentCode?.sentAt ?? null,
    handleResendOtp,
    isOtpOpen,
    error,
    handleCheckUser,
    handleVerifyOtp,
    closeOtpModal,
    leadDetailsQuery,
  };
};
