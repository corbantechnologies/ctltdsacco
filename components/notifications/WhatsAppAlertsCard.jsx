"use client";

// Members choose whether they get WhatsApp alerts (deposits, repayments,
// loans). Shown only when the SACCO has the WhatsApp alerts add-on.
import { useState } from "react";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useAxiosAuth from "@/hooks/authentication/useAxiosAuth";
import { getMyAlerts, setMyAlerts } from "@/services/notifications";
import { SACCO_CONFIG } from "@/lib/sacco-config";

const hasToken = (token) => !!token?.headers?.Authorization && !/undefined|null/.test(token.headers.Authorization);

export default function WhatsAppAlertsCard() {
  const token = useAxiosAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({
    queryKey: ["my-alerts"],
    queryFn: () => getMyAlerts(token),
    enabled: hasToken(token) && SACCO_CONFIG.enableWhatsapp,
  });
  if (!SACCO_CONFIG.enableWhatsapp || !data?.enabled) return null;

  const on = !data.whatsapp_opt_out;
  const toggle = async () => {
    setBusy(true);
    try {
      const next = await setMyAlerts(on, token);
      qc.setQueryData(["my-alerts"], next);
      toast.success(next.whatsapp_opt_out ? "WhatsApp alerts turned off" : "WhatsApp alerts turned on");
    } catch {
      toast.error("Could not change it. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageCircle className="h-6 w-6 text-primary" />
          WhatsApp alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="text-muted-foreground">
          Get a WhatsApp message when a deposit or loan repayment is recorded, when your loan is approved or paid out,
          and when someone asks you to be their guarantor. Messages come from the Wananchi Mali number and start with{" "}
          {SACCO_CONFIG.name}. Emails are not affected.
        </p>
        {data.phone_problem ? (
          <p className="text-amber-700">
            {data.phone_problem} on your profile, so no WhatsApp alerts can reach you. Ask the office to update your phone number.
          </p>
        ) : (
          <p>Sent to <span className="font-medium">{data.phone}</span>.</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <span className={on ? "font-medium text-emerald-700" : "font-medium text-stone-600"}>
            {on ? "On" : "Off"}
          </span>
          <Button size="sm" variant="outline" onClick={toggle} disabled={busy}>
            {on ? "Turn off" : "Turn on"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">You can also reply STOP to any alert to turn them off.</p>
      </CardContent>
    </Card>
  );
}
