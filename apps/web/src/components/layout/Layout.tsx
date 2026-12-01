
import type { ReactNode } from "react";
import Sidebar, { type PageId } from "./Sidebar";
import Header from "./Header";

interface LayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  title: string;
  children: ReactNode;
}

export default function Layout({
  activePage,
  onNavigate,
  title,
  children,
}: LayoutProps) {
  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <main className="main-area">
        <Header title={title} />

        <div key={activePage} className="page-content page-transition">
          {children}
        </div>
      </main>
    </div>
  );
}
