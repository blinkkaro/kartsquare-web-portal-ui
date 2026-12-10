import { type Service } from "../serviceList/listInteraface";

// Extended service details with additional information
export interface ServiceDetails extends Service {
  // Any additional fields that come from the detail endpoint
  provider_username?: string | null;
  full_description?: string;
  terms_and_conditions?: string;
  cancellation_policy?: string;
  /** Set by the review team when the service is REJECTED; cleared when it is resubmitted. */
  rejected_reason?: string | null;
}

export interface ServiceDetailsParams {
  id: string;
}
