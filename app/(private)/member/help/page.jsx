"use client";

import React from "react";
import Link from "next/link";
import { 
    HelpCircle, 
    ArrowRight, 
    Rocket, 
    PiggyBank, 
    HandCoins, 
    FileText, 
    ShieldCheck, 
    UserCircle,
    Mail,
    MessageCircle
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { SACCO_CONFIG } from "@/lib/sacco-config";
import GuideView from "@/components/guide/GuideView";
import memberGuide from "@/content/memberGuide";

export default function MemberHelpCenter() {
    const primaryColor = "var(--primary)";

    const quickLinks = [
        { title: "Getting Started", icon: Rocket, desc: "New here? Read the full portal guide below.", href: "#guide" },
        { title: "Savings Guide", icon: PiggyBank, desc: "How to manage your deposits and interest.", href: "/member/savings" },
        { title: "Loan Application", icon: HandCoins, desc: "Step-by-step guide to applying for credit.", href: "/member/loan-applications" },
        { title: "Statements", icon: FileText, desc: "Your yearly statement is on your dashboard.", href: "/member/dashboard" }
    ];

    const faqs = [
        {
            q: "How do I activate my account?",
            a: "Once registered by an Admin, you will receive an invitation email. Click the link to set your password. You can then log in using your Member Number."
        },
        {
            q: "My account says it is locked. What do I do?",
            a: "After 10 wrong passwords in a row your account is locked for 15 minutes, to stop anyone guessing it. Wait and try again, or use Forgot Password on the sign-in page. If it wasn't you, change your password and tell the SACCO office. New passwords need at least 8 characters with a capital letter, a small letter, a number and a symbol."
        },
        {
            q: "How do I apply for a loan?",
            a: "Navigate to the Loans section, select a product, and enter your amount. If your savings don't fully cover the loan, you'll need to invite other members to guarantee you."
        },
        {
            q: "What is the 'Amendment' status on my loan?",
            a: "This means the SACCO Admin has reviewed your request and suggested a different amount or term. You can accept these new terms to proceed or cancel the application."
        },
        {
            q: "How long does it take for my payment to reflect?",
            a: "To ensure accurate reconciliation with the SACCO's bank records, payment balances are typically updated by the end of the day. You can check your dashboard in the evening to see your new balance."
        },
        {
            q: "Can I use my savings as collateral?",
            a: "Yes! Most saving products can be used to self-guarantee your own loan, depending on the SACCO's specific rules."
        }
    ];

    return (
        <div className="w-full space-y-8">
            {/* Hero Section */}
            <div className="text-center space-y-4 py-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-semibold uppercase tracking-wider">
                    <HelpCircle className="w-4 h-4" />
                    Support Center
                </div>
                <h1 className="text-base font-semibold tracking-tight text-stone-900">
                    How can we help you grow?
                </h1>
                <p className="text-stone-600 text-lg max-w-2xl mx-auto">
                    Everything you need to know about managing your savings and loans with your SACCO.
                </p>
            </div>

            {/* Quick Link Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {quickLinks.map((link, idx) => (
                    <Link key={idx} href={link.href} className="block group">
                        <Card className="hover:border-[var(--primary)] transition-all hover:shadow-sm cursor-pointer h-full">
                            <CardHeader className="space-y-4">
                                <div className="w-10 h-10 rounded bg-stone-100 flex items-center justify-center text-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-white transition-colors">
                                    <link.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <CardTitle className="text-base flex items-center justify-between">
                                        <span>{link.title}</span>
                                        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-[var(--primary)]" />
                                    </CardTitle>
                                    <CardDescription className="text-xs leading-relaxed mt-1">{link.desc}</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* FAQs Section */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6 text-[var(--primary)]" />
                        Frequently Asked Questions
                    </h2>
                    <Card>
                        <CardContent className="pt-6">
                            <Accordion type="single" collapsible className="w-full">
                                {faqs.map((faq, idx) => (
                                    <AccordionItem key={idx} value={`item-${idx}`}>
                                        <AccordionTrigger className="text-left font-semibold text-stone-800 hover:text-[var(--primary)]">
                                            {faq.q}
                                        </AccordionTrigger>
                                        <AccordionContent className="text-stone-600 leading-relaxed">
                                            {faq.a}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </CardContent>
                    </Card>
                </div>

                {/* Contact Sidebar */}
                <div className="space-y-6">
                    <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                        <MessageCircle className="w-6 h-6 text-[var(--primary)]" />
                        Contact Us
                    </h2>
                    <Card className="bg-[var(--primary)] text-white border-none shadow-lg">
                        <CardHeader>
                            <CardTitle>Still have questions?</CardTitle>
                            <CardDescription className="text-white/80">
                                Our support team is here to help you with any issues.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-col sm:flex-row items-center gap-4 p-3 bg-white/10 rounded text-center sm:text-left">
                                <Mail className="w-5 h-5 flex-shrink-0" />
                                <div className="text-sm">
                                    <p className="font-semibold">Email Support</p>
                                    <p className="opacity-80 text-xs">{SACCO_CONFIG.supportEmail}</p>
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-4 p-3 bg-white/10 rounded text-center sm:text-left">
                                <UserCircle className="w-5 h-5 flex-shrink-0" />
                                <div className="text-sm">
                                    <p className="font-semibold">Admin Office</p>
                                    <p className="opacity-80 text-xs">Visit us during business hours</p>
                                </div>
                            </div>

                            <Button asChild className="w-full bg-white text-[var(--primary)] mt-4">
                                <a href={`mailto:${SACCO_CONFIG.supportEmail}`}>Email the office</a>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Full portal guide */}
            <div id="guide" className="rounded-lg border bg-white">
                <GuideView markdown={memberGuide} />
            </div>
        </div>
    );
}
