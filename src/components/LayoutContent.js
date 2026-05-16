"use client";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import NextAuthSessionProvider from "./SessionProvider";

export default function LayoutContent({ children }) {
  const pathname = usePathname();
  
 
  const hideSidebarRoutes = ["/login", "/register"];
  const shouldHideSidebar = hideSidebarRoutes.includes(pathname);

  return (
    <div className="min-h-screen flex">
      {!shouldHideSidebar && <Sidebar />}

      <main className="flex-1">
        <NextAuthSessionProvider>
          {children}
        </NextAuthSessionProvider>
      </main>
    </div>
  );
}