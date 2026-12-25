import { apiActions } from "@/tools/axios";

// The signed-in member's loan limits per product (a guide, not a decision).
export const getMyEligibility = async (token) =>
  (await apiActions.get("/api/v1/insights/eligibility/", token)).data;
