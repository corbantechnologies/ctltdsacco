"use client";

import { PaymentSplit, PaymentSplitTotals } from "@/components/loans/PaymentSplit";
import React, { useState, useMemo } from "react";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { useParams } from "next/navigation";
import { useFetchLoanDetail, useFetchLoanPayOffAmount } from "@/hooks/loans/actions";
import { useFetchMember } from "@/hooks/members/actions";
import { Banknote, Calendar, History, TrendingDown } from "lucide-react";
import { SACCO_CONFIG } from "@/lib/sacco-config";
import MemberLoadingSpinner from "@/components/general/MemberLoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import MpesaCreateLoanPaymentForm from "@/forms/loanrepayments/MpesaCreateLoanPayment";
const PersonalLoanDetailSkeleton = () => (
  <div className="w-full space-y-6 animate-pulse">
    <div className="h-4 w-48 bg-stone-200 rounded" />
    <div className="flex justify-between items-center">
      <div className="space-y-2">
        <div className="h-6 w-64 bg-stone-200 rounded" />
        <div className="h-4 w-40 bg-stone-200 rounded" />
      </div>
      <div className="h-10 w-32 bg-stone-200 rounded" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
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

function LoanDetail() {
    const { reference } = useParams(); // This is the correct loan REFERENCE for URLs

    const [activeTab, setActiveTab] = useState("overview");
    const [monthFilter, setMonthFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [isMpesaModalOpen, setIsMpesaModalOpen] = useState(false);

    const itemsPerPage = 50;

    const { isLoading: isLoadingLoan, data: loan } = useFetchLoanDetail(reference);
    const { isLoading: isLoadingMember } = useFetchMember();
    const { data: payoffQuote } = useFetchLoanPayOffAmount(reference);

    const schedule = useMemo(() =>
        loan?.application_details?.projection_snapshot?.schedule ||
        loan?.projection_snapshot?.schedule || [],
        [loan]
    );
    const hasInsurance = schedule.some((r) => Number(r.insurance_due || 0) > 0);
    const insuranceOwed = Number(loan?.insurance_owed || 0);

    const allTransactions = useMemo(() => {
        if (!loan) return [];
        const disbursements = (loan.disbursements || []).map(d => ({
            ...d,
            type: 'Disbursement',
            date: d.transaction_date || d.created_at,
            status: d.transaction_status || 'Completed'
        }));
        const payments = (loan.loan_payments || loan.repayments || []).map(p => ({
            ...p,
            type: 'Repayment',
            date: p.transaction_date || p.created_at,
            status: p.transaction_status || 'Completed'
        }));
        return [...disbursements, ...payments].sort((a, b) =>
            new Date(b.date) - new Date(a.date)
        );
    }, [loan]);

    const filteredTransactions = useMemo(() => {
        return allTransactions.filter((t) => {
            const tDate = new Date(t.date);
            if (monthFilter) {
                const [year, month] = monthFilter.split("-").map(Number);
                const start = startOfMonth(new Date(year, month - 1));
                const end = endOfMonth(new Date(year, month - 1));
                if (!isWithinInterval(tDate, { start, end })) return false;
            }
            if (statusFilter && t.status !== statusFilter) return false;
            return true;
        });
    }, [allTransactions, monthFilter, statusFilter]);

    const availableMonths = useMemo(() => {
        const months = new Set();
        allTransactions.forEach((t) => {
            if (t.date) {
                const d = new Date(t.date);
                if (!isNaN(d.getTime())) {
                    const key = format(d, "yyyy-MM");
                    months.add(key);
                }
            }
        });
        return Array.from(months).sort().reverse();
    }, [allTransactions]);

    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage) || 1;

    const paginatedTransactions = filteredTransactions.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const formatCurrency = (amount) => `KES ${parseFloat(amount || 0).toFixed(2)}`;
    const formatDate = (dateStr) => dateStr ? format(new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`), "MMM dd, yyyy") : "N/A";

    if (isLoadingLoan || isLoadingMember) {
        return (
            <div className="w-full">
                <PersonalLoanDetailSkeleton />
            </div>
        );
    }
    if (!loan) return <div className="p-8 text-center text-muted-foreground">Loan details not found.</div>;

    return (
        <div className="w-full">
            <div className="w-full space-y-6">

                {/* Breadcrumbs */}
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/member/dashboard">Dashboard</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/member/loans">Loans</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbPage>{loan.product} Loan</BreadcrumbPage>
                    </BreadcrumbList>
                </Breadcrumb>

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-xl font-semibold text-stone-900">{loan.product} Loan</h1>
                            <Badge
                                variant={loan.status === 'Active' ? 'default' : 'secondary'}
                                className={loan.status === 'Active' ? 'bg-[var(--primary)] text-white' : ''}
                            >
                                {loan.status}
                            </Badge>
                        </div>
                        <p className="text-muted-foreground font-mono">{loan.account_number}</p>
                    </div>

                    {SACCO_CONFIG.enableMpesa && (
                        <Button
                            className="bg-[var(--primary)] hover:bg-[var(--primary-hover)]"
                            onClick={() => setIsMpesaModalOpen(true)}
                        >
                            Make Repayment
                        </Button>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex space-x-1 rounded bg-stone-200 p-1 w-fit max-w-full overflow-x-auto">
                    {['overview', 'schedule', 'transactions'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium rounded transition-all whitespace-nowrap ${activeTab === tab
                                ? 'bg-white text-[var(--primary)] shadow'
                                : 'text-stone-600 hover:bg-white/70'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="space-y-6">
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Summary List View (Replaces cramped cards) */}
                            <Card className="lg:col-span-12 border border-stone-200 shadow-sm bg-white overflow-hidden">
                                <CardHeader className="py-3.5 px-4 sm:px-6 bg-stone-50/70 border-b border-stone-100 flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle className="text-sm font-semibold text-stone-900">
                                            Loan Financial Summary
                                        </CardTitle>
                                        <CardDescription className="text-xs text-stone-500">
                                            Balances, accrued interest, fees, and total loan obligation
                                        </CardDescription>
                                    </div>
                                </CardHeader>
                                <div className="divide-y divide-stone-100">
                                    {/* Outstanding Balance */}
                                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/40 transition-colors">
                                        <div className="flex items-center gap-3.5">
                                            <div className="p-2.5 rounded-lg bg-orange-50 text-[var(--accent)] shrink-0">
                                                <TrendingDown className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">Outstanding Balance</p>
                                                <p className="text-xs text-muted-foreground">Remaining balance including accrued interest</p>
                                            </div>
                                        </div>
                                        <div className="text-left sm:text-right pl-12 sm:pl-0">
                                            <p className="text-lg sm:text-xl xl:text-2xl font-semibold break-words text-[var(--accent)]">{formatCurrency(loan.outstanding_balance)}</p>
                                            <p className="text-[11px] text-muted-foreground">Current total owed</p>
                                            {insuranceOwed > 0 && (
                                                <p className="text-[11px] text-sky-700">+ Loan insurance {formatCurrency(insuranceOwed)} (paid {formatCurrency(loan.insurance_paid)} of {formatCurrency(loan.total_insurance)})</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Outstanding Principal */}
                                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/40 transition-colors">
                                        <div className="flex items-center gap-3.5">
                                            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                                                <Banknote className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">Outstanding Principal</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {loan.onboarding_method === "balance_forward" ? "Principal at cut-off" : "Original Disbursed"}:{" "}
                                                    <span className="font-medium text-stone-700">{formatCurrency(loan.principal)}</span>
                                                    {" "}• Paid: <span className="font-medium text-emerald-700">{formatCurrency(loan.total_principal_paid || 0)}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-left sm:text-right pl-12 sm:pl-0">
                                            <p className="text-lg sm:text-xl xl:text-2xl font-semibold break-words text-green-700">
                                                {formatCurrency(loan.outstanding_principal ?? (parseFloat(loan.principal || 0) - parseFloat(loan.total_principal_paid || 0)))}
                                            </p>
                                            <p className="text-[11px] text-muted-foreground">Principal remaining to repay</p>
                                        </div>
                                    </div>

                                    {/* Interest Accrued */}
                                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/40 transition-colors">
                                        <div className="flex items-center gap-3.5">
                                            <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 shrink-0">
                                                <Calendar className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">Interest Accrued</p>
                                                <p className="text-xs text-muted-foreground">
                                                    Rate: {loan.product_details?.interest_rate}% {loan.product_details?.interest_period || "Monthly"}
                                                    {" "}• Method: {loan.product_details?.interest_method === "Flat" ? "Flat-rate" : "Reducing Balance"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-left sm:text-right pl-12 sm:pl-0">
                                            <p className="text-lg sm:text-xl xl:text-2xl font-semibold break-words text-stone-900">{formatCurrency(loan.total_interest_accrued)}</p>
                                            <p className="text-[11px] text-muted-foreground">Total interest charged</p>
                                        </div>
                                    </div>

                                    {/* Total Loan Amount */}
                                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/40 transition-colors">
                                        <div className="flex items-center gap-3.5">
                                            <div className="p-2.5 rounded-lg bg-emerald-50 text-[var(--primary)] shrink-0">
                                                <History className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">Total Loan Amount</p>
                                                <p className="text-xs text-muted-foreground">Full lifetime loan sum (Principal + Interest)</p>
                                            </div>
                                        </div>
                                        <div className="text-left sm:text-right pl-12 sm:pl-0">
                                            <p className="text-lg sm:text-xl xl:text-2xl font-semibold break-words text-[var(--primary)]">{formatCurrency(loan.total_loan_amount)}</p>
                                            <p className="text-[11px] text-muted-foreground">Total loan commitment</p>
                                        </div>
                                    </div>

                                    {/* Pending Fees */}
                                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/40 transition-colors">
                                        <div className="flex items-center gap-3.5">
                                            <div className="p-2.5 rounded-lg bg-red-50 text-red-600 shrink-0">
                                                <Banknote className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">Pending Fees</p>
                                                <p className="text-xs text-muted-foreground">Processing and administrative fee balances</p>
                                            </div>
                                        </div>
                                        <div className="text-left sm:text-right pl-12 sm:pl-0">
                                            <p className="text-lg sm:text-xl xl:text-2xl font-semibold break-words text-red-600">
                                                {formatCurrency((loan?.processing_fees || []).filter(f => f.status === 'Pending').reduce((acc, f) => acc + (parseFloat(f.amount) || 0) - (parseFloat(f.amount_paid) || 0), 0))}
                                            </p>
                                            <p className="text-[11px] text-muted-foreground">Outstanding fee amount</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            {/* Payoff Quote */}
                            <Card className="lg:col-span-5 border-green-200 bg-green-50/30">
                                <CardHeader className="bg-green-100/60">
                                    <CardTitle className="text-lg flex items-center gap-2 text-green-800">
                                        <Banknote className="h-5 w-5" /> Payoff Quote
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-3">
                                    {payoffQuote ? (
                                        <>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Principal</span><span>{formatCurrency(payoffQuote.principal_to_clear)}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Accrued Interest</span><span>{formatCurrency(payoffQuote.interest_to_recognize)}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Unpaid Fees</span><span>{formatCurrency(payoffQuote.unpaid_fees)}</span></div>
                                            <Separator />
                                            <div className="flex justify-between text-lg font-semibold text-green-700">
                                                <span>Total Payoff Today</span>
                                                <span>{formatCurrency(payoffQuote.total_payoff_amount)}</span>
                                            </div>
                                        </>
                                    ) : <p className="text-center py-8 text-muted-foreground">Payoff quote not available</p>}
                                </CardContent>
                            </Card>

                            {/* Loan Terms */}
                            <Card className="lg:col-span-7">
                                <CardHeader><CardTitle>Loan Terms</CardTitle></CardHeader>
                                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                                    {(loan.onboarding_method === "balance_forward" || loan.onboarding_method === "paid_to_date") && loan.cut_off_date && (
                                        <div className="sm:col-span-2 rounded border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600">
                                            {loan.onboarding_method === "balance_forward"
                                                ? `This loan was brought forward from the SACCO's records with its balance on ${formatDate(loan.cut_off_date)}. The schedule starts from that date.`
                                                : `Repayments made before ${formatDate(loan.cut_off_date)} were brought forward from the SACCO's records as one payment.`}
                                            {loan.original_principal ? ` Original loan: ${formatCurrency(loan.original_principal)}${loan.original_start_date ? ` on ${formatDate(loan.original_start_date)}` : ""}.` : ""}
                                        </div>
                                    )}
                                    <div><span className="text-muted-foreground">Start Date</span><p className="font-medium">{formatDate(loan.start_date)}</p></div>
                                    <div><span className="text-muted-foreground">End Date</span><p className="font-medium">{formatDate(loan.end_date)}</p></div>
                                    <div>
                                        <span className="text-muted-foreground">Interest Rate</span>
                                        <p className="font-medium">
                                            {loan.product_details?.interest_rate}% {loan.product_details?.interest_period}
                                            {" "}·{" "}
                                            <span className={loan.product_details?.interest_method === "Flat" ? "text-amber-600" : "text-blue-600"}>
                                                {loan.product_details?.interest_method === "Flat" ? "Flat-rate" : "Reducing Balance"}
                                            </span>
                                        </p>
                                    </div>
                                    <div><span className="text-muted-foreground">Product</span><p className="font-medium">{loan.product}</p></div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'schedule' && (
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <Calendar className="h-5 w-5" /> Repayment Schedule
                                    </CardTitle>
                                    <CardDescription>
                                        {loan.product_details?.interest_method === "Flat"
                                            ? "Flat-rate: interest is charged on the original principal. Processing fee is spread evenly. The balance column shows total amount still outstanding."
                                            : "Reducing balance: interest is charged on the remaining principal each period. The balance column shows remaining principal after each payment."}
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-stone-50">
                                            <TableHead>Installment</TableHead>
                                            <TableHead>Due Date</TableHead>
                                            <TableHead>Principal</TableHead>
                                            <TableHead>{loan.product_details?.interest_method === "Flat" ? "Interest (Flat)" : "Interest (Reducing)"}</TableHead>
                                            {hasInsurance && <TableHead>Insurance</TableHead>}
                                            <TableHead>Total Due</TableHead>
                                            <TableHead>Principal Paid</TableHead>
                                            <TableHead>Interest Paid</TableHead>
                                            {hasInsurance && <TableHead>Insurance Paid</TableHead>}
                                            <TableHead>Total Paid</TableHead>
                                            <TableHead>Uncleared</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">{loan.product_details?.interest_method === "Flat" ? "Remaining Balance (Total)" : "Remaining Principal"}</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {schedule.map((item, i) => (
                                            <TableRow key={i}>
                                                <TableCell className="font-medium">{item.installment_code}</TableCell>
                                                <TableCell>{formatDate(item.due_date)}</TableCell>
                                                <TableCell>{formatCurrency(item.principal_due)}</TableCell>
                                                <TableCell>{formatCurrency(item.interest_due)}</TableCell>
                                                {hasInsurance && <TableCell>{formatCurrency(item.insurance_due || 0)}</TableCell>}
                                                
                                                <TableCell className="font-semibold text-[var(--primary)]">{formatCurrency(item.total_due)}</TableCell>
                                                <TableCell>{formatCurrency(item.principal_paid || 0)}</TableCell>
                                                <TableCell>{formatCurrency(item.interest_paid || 0)}</TableCell>
                                                {hasInsurance && <TableCell className="text-sky-700">{formatCurrency(item.insurance_paid || 0)}</TableCell>}
                                                <TableCell className="font-medium">{formatCurrency(item.amount_paid || 0)}</TableCell>
                                                <TableCell className="font-medium text-amber-700">{formatCurrency((item.total_due || 0) - (item.amount_paid || 0))}</TableCell>
                                                <TableCell>
                                                    <Badge variant={item.is_paid ? "default" : "secondary"} className={item.is_paid ? "bg-green-100 text-green-700" : ""}>
                                                        {item.is_paid ? "Paid" : "Pending"}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right text-muted-foreground">{formatCurrency(item.balance_after)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {activeTab === 'transactions' && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <History className="h-5 w-5" /> Transaction History
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                                    <select
                                        value={monthFilter}
                                        onChange={(e) => {
                                            setMonthFilter(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="text-xs px-3 py-2 rounded-md border border-stone-300 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_18%,transparent)] disabled:bg-stone-50 disabled:opacity-60"
                                    >
                                        <option value="">All Months</option>
                                        {availableMonths.map((m) => {
                                            const [year, month] = m.split("-").map(Number);
                                            const label = format(new Date(year, month - 1, 1), "MMMM yyyy");
                                            return (
                                                <option key={m} value={m}>
                                                    {label}
                                                </option>
                                            );
                                        })}
                                    </select>
                                    <span className="text-xs text-muted-foreground">
                                        {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
                                    </span>
                                </div>

                                <div className="overflow-x-auto rounded-lg border">
                                    <PaymentSplitTotals payments={loan.loan_payments || []} />
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-stone-50">
                                                <TableHead>Transaction Date</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Amount</TableHead>
                                                <TableHead>Split</TableHead>
                                                <TableHead>Method</TableHead>
                                                <TableHead>Status</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {paginatedTransactions.map((t, i) => (
                                                <TableRow key={i}>
                                                    <TableCell>{formatDate(t.date)}</TableCell>
                                                    <TableCell>
                                                        <Badge variant={t.type === 'Disbursement' ? "default" : "secondary"}>
                                                            {t.type === 'Repayment' ? (t.repayment_type || 'Repayment') : t.type}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-semibold">{formatCurrency(t.amount)}</TableCell>
                                                    <TableCell>{t.type === 'Repayment' ? <PaymentSplit allocation={t.allocation} /> : null}</TableCell>
                                                    <TableCell>{t.payment_method || t.method || 'N/A'}</TableCell>
                                                    <TableCell>
                                                        {t.status === "Reversed" ? (
                                                            <Badge variant="destructive" className="bg-red-100 text-red-700 border-red-200">Reversed</Badge>
                                                        ) : t.status === "Failed" ? (
                                                            <Badge variant="destructive">Failed</Badge>
                                                        ) : t.status === "Pending" ? (
                                                            <Badge variant="secondary">Pending</Badge>
                                                        ) : (
                                                            <Badge variant="default" className="bg-green-100 text-green-700 hover:bg-green-100">Completed</Badge>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            {paginatedTransactions.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                                        No transactions found
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Pagination controls */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-stone-100">
                                        <span className="text-xs text-stone-500">
                                            Showing page {currentPage} of {totalPages} ({filteredTransactions.length} total records)
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                disabled={currentPage === 1}
                                                className="h-8 text-xs"
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                                disabled={currentPage === totalPages}
                                                className="h-8 text-xs"
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* Correct Modal */}
            <MpesaCreateLoanPaymentForm
                isOpen={isMpesaModalOpen}
                onClose={() => setIsMpesaModalOpen(false)}
                loanReference={reference}
                loanAccountNumber={loan?.account_number}
                payoffQuote={payoffQuote}
            />
        </div>
    );
}

export default LoanDetail;


