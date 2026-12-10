import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Sidebar, MobileSidebarDrawer } from "./Sidebar";
import { TopBar } from "./TopBar";
import { PlanLimitDialog } from "@/components/PlanLimitDialog";
import { PlanStatusBanner } from "./PlanStatusBanner";
import { CopilotProvider } from "./CopilotContext";
import { InspectLensOverlay } from "./InspectLensOverlay";
import { GlobalCopilot } from "./GlobalCopilot";
import { NotificationProvider } from "@/lib/notifications.context";
import { ToastContainer } from "./ToastContainer";
import { NotificationChannelsModal } from "./NotificationChannelsModal";
import { VoiceProvider } from "@/lib/voice.context";
import { AudioWaveform } from "./AudioWaveform";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoading = useRouterState({ select: (s) => s.isLoading || s.isTransitioning });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <VoiceProvider>
      <NotificationProvider>
        <CopilotProvider>
          <div className="flex min-h-dvh w-full flex-col bg-[#FBF6E6] text-[#111111]">
            {/* Route pending progress hairline */}
            <div
              aria-hidden="true"
              className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden transition-opacity duration-150 ${
                isLoading ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                className="h-full w-1/3 bg-[#0B7A4B]"
                style={{ animation: "nav-progress 1s cubic-bezier(0.22, 1, 0.36, 1) infinite" }}
              />
            </div>

            <div className="flex flex-1 min-h-0">
              <Sidebar />
              <MobileSidebarDrawer
                open={mobileNavOpen}
                onClose={() => setMobileNavOpen(false)}
              />

              <div className="flex min-w-0 flex-1 flex-col">
                <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />
                <PlanStatusBanner />

                <main className="flex-1 px-4 py-6 sm:px-6 md:px-8 lg:px-10 lg:py-8">
                  <div
                    key={pathname}
                    className="route-transition mx-auto w-full max-w-[1200px]"
                  >
                    {children}
                  </div>
                </main>

                <footer className="flex min-h-[48px] flex-wrap items-center justify-between gap-3 border-t-2 border-[#111111] bg-white px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#4A4A4A] sm:px-6 lg:px-10">
                  <span>© {new Date().getFullYear()} ClauseGraph</span>
                  <nav className="flex items-center gap-5">
                    <Link to="/terms" className="hover:text-[#111111] hover:underline">
                      Terms
                    </Link>
                    <Link to="/privacy" className="hover:text-[#111111] hover:underline">
                      Privacy
                    </Link>
                    <Link to="/refund" className="hover:text-[#111111] hover:underline">
                      Refunds
                    </Link>
                  </nav>
                </footer>
              </div>
            </div>

            <PlanLimitDialog />
            <InspectLensOverlay />
            <GlobalCopilot />
            <ToastContainer />
            <NotificationChannelsModal />
            <AudioWaveform />
          </div>
        </CopilotProvider>
      </NotificationProvider>
    </VoiceProvider>
  );
}
