"use client";

import { confirmToast } from "@/lib/confirm-toast";
import React, { use, useMemo, useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useFetchLoanApplicationDetail } from "@/hooks/loanapplications/actions";
import MemberLoadingSpinner from "@/components/general/MemberLoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Pencil,
  X,
  Send,
  Users,
  Loader2,
  Trash2,
} from "lucide-react";
import { MemberUpdateLoanApplication } from "@/forms/loanapplications/MemberUpdateLoanApplication";
import CreateGuaranteeRequest from "@/forms/guaranteerequests/CreateGuaranteeRequest";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import useAxiosAuth from "@/hooks/authentication/useAxiosAuth";
import toast from "react-hot-toast";
import {
  submitForAmendment,
  submitLoanApplication,
  acceptAmendment,
  rejectAmendment,
  deleteLoanApplication,
} from "@/services/loanapplications";
import EmptyState from "@/components/general/EmptyState";

export default function LoanApplicationDetail({ params }) {
  const { reference } = use(params);
  const {
    data: application,
    isPending,
    isError,
    refetch,
  } = useFetchLoanApplicationDetail(reference);
  const token = useAxiosAuth();
  const router = useRouter();
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isGuarantorModalOpen, setIsGuarantorModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitForAmendment = async () => {
    setIsSubmitting(true);
    try {
      await submitForAmendment(reference, token);
      toast.success("Application submitted to SACCO successfully!");
      refetch();
    } catch (error) {
      console.error("Submission failed", error);
      toast.error(error?.response?.data?.detail || "Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitLoanApplication = () => {
    toast(
      (t) => (
        <div className="flex flex-col gap-3">
          <div className="font-medium text-stone-900">
            Submit application for approval?
          </div>
          <div className="flex gap-3 justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.dismiss(t.id)}
              className="h-8"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="h-8 bg-[var(--primary)] hover:bg-[var(--primary-hover)]"
              onClick={async () => {
                toast.dismiss(t.id);
                setIsSubmitting(true);
                try {
                  await submitLoanApplication(reference, token);
                  toast.success("Application submitted for approval!");
                  refetch();
                } catch (error) {
                  console.error("Submission failed", error);
                  toast.error(error?.response?.data?.detail || "Failed to submit application.");
                } finally {
                  setIsSubmitting(false);
                }
              }}
            >
              Confirm
            </Button>
          </div>
        </div>
      ),
      { duration: Infinity, position: "top-center" }
    );
  };

  const handleAcceptAmendment = async () => {
    setIsSubmitting(true);
    try {
      await acceptAmendment(reference, token);
      toast.success("Amendment accepted successfully!");
      refetch();
    } catch (error) {
      console.error("Acceptance failed", error);
      toast.error("Failed to accept amendment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRejectAmendment = async () => {
    if (
      !(await confirmToast(
        "Are you sure you want to reject this amendment? This will cancel your application.", { danger: true }
      ))
    )
      return;
    setIsSubmitting(true);
    try {
      await rejectAmendment(reference, token);
      toast.success("Amendment rejected. Application cancelled.");
      refetch();
    } catch (error) {
      console.error("Rejection failed", error);
      toast.error("Failed to reject amendment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteApplication = async () => {
    if (
      !(await confirmToast(
        "Are you sure you want to delete this loan application? This action cannot be undone.", { danger: true }
      ))
    )
      return;
    setIsSubmitting(true);
    try {
      await deleteLoanApplication(reference, token);
      toast.success("Loan application deleted successfully.");
      router.push("/member/loan-applications");
    } catch (error) {
      console.error("Deletion failed", error);
      toast.error("Failed to delete application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const schedule = useMemo(() => {
    return application?.projection?.schedule || [];
  }, [application]);
  const totalInsurance = Number(application?.projection?.total_insurance || 0);

const LoanApplicationDetailSkeleton = () => (
  <div className="w-full space-y-6 animate-pulse">
    <div className="h-4 w-48 bg-stone-200 rounded" />
    <div className="flex justify-between items-center">
      <div className="space-y-2">
        <div className="h-6 w-64 bg-stone-200 rounded" />
        <div className="h-4 w-40 bg-stone-200 rounded" />
      </div>
      <div className="h-10 w-32 bg-stone-200 rounded" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="h-24 bg-stone-200 rounded-lg" />
          <div className="h-24 bg-stone-200 rounded-lg" />
          <div className="h-24 bg-stone-200 rounded-lg" />
        </div>
        <div className="h-96 bg-stone-200 rounded-lg" />
      </div>
      <div className="h-96 bg-stone-200 rounded-lg" />
    </div>
  </div>
);

  if (isPending) {
    return (
      <div className="w-full">
        <LoanApplicationDetailSkeleton />
      </div>
    );
  }
  if (isError || !application)
    return (
      <div className="p-8">
        <EmptyState
          title={isError ? "Error Loading Application" : "Application Not Found"}
          message={
            isError
              ? "There was a problem fetching the loan application. Please try again later."
              : "The loan application you are looking for does not exist or has been deleted."
          }
          icon={FileText}
        />
      </div>
    );

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
      case "Disbursed":
        return "bg-green-100 text-green-700 hover:bg-green-200 border-green-200";
      case "Rejected":
      case "Declined":
        return "bg-red-100 text-red-700 hover:bg-red-200 border-red-200";
      case "In Progress":
        return "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200";
      case "Amended":
        return "bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200";
      case "Ready for Submission":
        return "bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200";
      default:
        return "bg-stone-100 text-stone-700 hover:bg-stone-200 border-stone-200";
    }
  };

  return (
    <div className="w-full">
      <div className="w-full space-y-6">
        {/* Breadcrumb */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/member/dashboard">
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/member/loan-applications">
                Loan Applications
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbPage>{application.reference}</BreadcrumbPage>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-base font-semibold text-stone-900">
                {application.product} Application
              </h1>
            </div>
            <p className="text-muted-foreground font-mono mt-1">
              Ref: {application.reference}
            </p>
          </div>

          {/* Action Buttons based on Status */}
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <Badge
              className={getStatusColor(application.status)}
              variant="outline"
            >
              {application.status}
            </Badge>
            {application.status === "Pending" && (
              <>
                <Button
                  variant="outline"
                  onClick={handleDeleteApplication}
                  className="border-red-600 text-red-600 hover:bg-red-50 w-full sm:w-auto"
                  disabled={isSubmitting}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Application
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsUpdateModalOpen(true)}
                  className="border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary)]/10 w-full sm:w-auto"
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Update Application
                </Button>
                <Button
                  onClick={handleSubmitForAmendment}
                  disabled={isSubmitting}
                  className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] w-full sm:w-auto"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Submit for Amendment
                </Button>
              </>
            )}
            {application.status === "Amended" && (
              <>
                <Button
                  onClick={handleRejectAmendment}
                  disabled={isSubmitting}
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50 w-full sm:w-auto"
                >
                  Reject
                </Button>
                <Button
                  onClick={handleAcceptAmendment}
                  disabled={isSubmitting}
                  className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] w-full sm:w-auto"
                >
                  Accept Amendment
                </Button>
              </>
            )}
            {application.status === "Ready for Submission" && (
              <Button
                onClick={handleSubmitLoanApplication}
                disabled={isSubmitting}
                className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] w-full sm:w-auto"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Submit Application
              </Button>
            )}
            {application.status === "In Progress" && (
              <Button
                onClick={() => setIsGuarantorModalOpen(true)}
                variant="outline"
                className="w-full sm:w-auto"
              >
                Request Guarantors
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Financial Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-[var(--primary)]">
                  Application Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Requested Amount
                  </p>
                  <p className="text-xl font-semibold text-stone-900">
                    {formatCurrency(application.requested_amount)}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Repayment Frequency:
                    </span>
                    <span className="font-medium capitalize">
                      {application.repayment_frequency}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Term:</span>
                    <span className="font-medium">
                      {application.term_months} Months
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Target Start Date:
                    </span>
                    <span className="font-medium">
                      {application.start_date}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-stone-50/50 border-t p-4 flex flex-col gap-2">
                <div className="w-full flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">
                    Projected Total Interest:
                  </span>
                  <span className="font-semibold text-stone-900">
                    {formatCurrency(application.total_interest)}
                  </span>
                </div>

                {totalInsurance > 0 && (
                  <div className="w-full flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">
                      Loan Insurance{application.product_details?.insurance_provider ? ` (${application.product_details.insurance_provider})` : ""}:
                    </span>
                    <span className="font-semibold text-stone-900">
                      {formatCurrency(totalInsurance)}
                    </span>
                  </div>
                )}

                <div className="w-full flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">
                    Processing Fee:
                  </span>
                  <span className="font-semibold text-stone-900">
                    {formatCurrency(application.processing_fee)}
                  </span>
                </div>
              </CardFooter>
            </Card>

            {/* Repayment Schedule Projection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Projected Repayment Schedule
                </CardTitle>
                <CardDescription>
                  {application.product_details?.interest_method === "Flat"
                    ? "Flat-rate: interest is charged on the original principal. Processing fee is spread evenly. The balance column shows total amount still outstanding."
                    : "Reducing balance: interest is charged on the remaining principal each period. The balance column shows remaining principal after each payment."}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 sm:p-6">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-stone-50/50">
                        <TableHead>Due Date</TableHead>
                        <TableHead>Principal</TableHead>
                        <TableHead>{application.product_details?.interest_method === "Flat" ? "Interest (Flat)" : "Interest (Reducing)"}</TableHead>
                        {totalInsurance > 0 && <TableHead>Insurance</TableHead>}
                        <TableHead>Total Due</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">{application.product_details?.interest_method === "Flat" ? "Remaining Balance (Total)" : "Remaining Principal"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {schedule.map((row, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium whitespace-nowrap">
                            {format(new Date(row.due_date), "MMM dd, yyyy")}
                          </TableCell>
                          <TableCell>
                            {formatCurrency(row.principal_due)}
                          </TableCell>
                          <TableCell>
                            {formatCurrency(row.interest_due)}
                          </TableCell>
                          {totalInsurance > 0 && (
                            <TableCell>
                              {formatCurrency(row.insurance_due || 0)}
                            </TableCell>
                          )}
                          <TableCell className="font-semibold text-[var(--primary)]">
                            {formatCurrency(row.total_due)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                row.is_paid
                                  ? "bg-green-100 text-green-700 border-green-200"
                                  : "bg-stone-100 text-stone-700 border-stone-200"
                              }
                            >
                              {row.is_paid ? "Paid" : "Not Paid"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {formatCurrency(row.balance_after)}
                          </TableCell>
                        </TableRow>
                      ))}
                      {schedule.length === 0 && (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="text-center h-24 text-muted-foreground"
                          >
                            {application.status === "Pending"
                              ? "Schedule will be generated upon approval."
                              : "No schedule available."}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Right Column */}
          <div className="space-y-6">
            {/* Guarantee Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-[var(--primary)]" />
                  Coverage Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Required Coverage
                    </span>
                    <span className="font-medium">
                      {formatCurrency(application.requested_amount)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span>Self Guaranteed</span>
                    <span className="font-medium text-green-700">
                      {formatCurrency(application.self_guaranteed_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Guarantors</span>
                    <span className="font-medium text-blue-700">
                      {formatCurrency(application.total_guaranteed_by_others)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold pt-2 border-t">
                    <span>Total Coverage</span>
                    <span>
                      {formatCurrency(application.effective_coverage)}
                    </span>
                  </div>
                </div>

                {application.is_fully_covered ? (
                  <div className="rounded bg-green-50 p-3 text-sm text-green-700 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                    Loan is fully covered and ready for review.
                  </div>
                ) : (
                  <div className="rounded bg-amber-50 p-3 text-sm text-amber-700 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    Remaining coverage needed:{" "}
                    {formatCurrency(application.remaining_to_cover)}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Guarantors List */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  Guarantors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {application.guarantors?.length > 0 ? (
                  application.guarantors.map((g, i) => (
                    <div
                      key={i}
                      className="flex justify-between items-start border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-sm">
                          {g.guarantor_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {g.guarantor}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">
                          {formatCurrency(g.guaranteed_amount)}
                        </p>
                        <Badge
                          variant="outline"
                          className={`text-xs mt-1 ${g.status === "Accepted"
                            ? "bg-green-50 text-green-700 border-green-200"
                            : g.status === "Declined" ||
                              g.status === "Cancelled"
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-stone-100 text-stone-700"
                            }`}
                        >
                          {g.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No guarantors added.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Additional Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-5 w-5 text-stone-500" />
                  Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-stone-600 italic">
                  {application.amendment_note || "No additional notes."}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Update Modal */}
        {isUpdateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded shadow-xl w-full max-w-md">
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-base font-semibold text-stone-900">
                  Update Application
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="h-8 w-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-6">
                <MemberUpdateLoanApplication
                  closeModal={() => setIsUpdateModalOpen(false)}
                  reference={reference}
                  loanApplication={application}
                  onSuccess={refetch}
                />
              </div>
            </div>
          </div>
        )}

        {/* Guarantee Request Modal */}
        <Dialog
          open={isGuarantorModalOpen}
          onOpenChange={setIsGuarantorModalOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Guarantor</DialogTitle>
              <DialogDescription>
                Select a guarantor to send a request to.
              </DialogDescription>
            </DialogHeader>
            <CreateGuaranteeRequest
              loanApplication={application}
              onSuccess={() => {
                setIsGuarantorModalOpen(false);
                refetch();
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}


