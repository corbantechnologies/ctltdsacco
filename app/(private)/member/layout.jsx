"use client";
import MemberNavbar, { MemberSidebarProvider } from "@/components/members/Navbar";
import React from "react";

function MemberLayout({ children }) {
  return (
    <MemberSidebarProvider>
      <div className="w-full">
        <MemberNavbar>{children}</MemberNavbar>
      </div>
    </MemberSidebarProvider>
  );
}

export default MemberLayout;
