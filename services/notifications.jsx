"use client";

import { apiActions } from "@/tools/axios";

// The member's own WhatsApp alerts switch (/api/v1/notifications/me/).
export const getMyAlerts = async (token) => (await apiActions.get("/api/v1/notifications/me/", token)).data;
export const setMyAlerts = async (optOut, token) =>
  (await apiActions.patch("/api/v1/notifications/me/", { whatsapp_opt_out: optOut }, token)).data;
