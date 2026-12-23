"use client";
import MemberNavbar, { MemberSidebarProvider } from "@/components/members/Navbar";
import React from "react";
import IdleSignOut from "@/components/general/IdleSignOut";

function MemberLayout({ children }) {
  return (
    <MemberSidebarProvider>
      <div className="w-full">
        <MemberNavbar>{children}</MemberNavbar>
        <IdleSignOut />
      </div>
    </MemberSidebarProvider>
  );
}

export default MemberLayout;
