import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { StaleDataBanner, Toasts } from "../components/ui";

export default function MainLayout() {
  return (
    <div className="flex h-screen bg-slate-100 text-slate-900">
      <Sidebar />
      <main id="main" className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1200px] px-5 py-6 xl:px-8 xl:py-7">
          <StaleDataBanner />
          <Outlet />
        </div>
      </main>
      <Toasts />
    </div>
  );
}
