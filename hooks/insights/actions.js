"use client";

import { useQuery } from "@tanstack/react-query";
import useAxiosAuth from "../authentication/useAxiosAuth";
import { getMyEligibility } from "@/services/insights";

export function useMyEligibility() {
  const token = useAxiosAuth();
  return useQuery({
    queryKey: ["insights", "eligibility"],
    queryFn: () => getMyEligibility(token),
    enabled: !!token,
  });
}
