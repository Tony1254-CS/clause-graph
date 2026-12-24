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
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <VoiceProvider>
      <NotificationProvider>
        <CopilotProvider>
          <div className="flex min-h-dvh w-full flex-col bg-[#FDF8EC] text-[#082738]">
            {/* Route pending progress hairline */}
            <div
              aria-hidden="true"
              className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] overflow-hidden transition-opacity duration-150 ${
                isLoading ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                className="h-full w-1/3 bg-[#082738]"
                style={{ animation: "nav-progress 1s cubic-bezier(0.2, 0.8, 0.2, 1) infinite" }}
              />
            </div>

            <div className="flex min-h-0 flex-1">
              <Sidebar />
              <MobileSidebarDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

              <div className="flex min-w-0 flex-1 flex-col">
                <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />
                <PlanStatusBanner />

                <main className="flex-1 px-4 py-6 sm:px-6 md:px-8 lg:px-10 lg:py-8">
                  <div key={pathname} className="mx-auto w-full max-w-[1200px]">
                    {children}
                  </div>
                </main>

                <footer className="flex min-h-[48px] flex-wrap items-center justify-between gap-3 border-t border-[#DEDBD1] bg-[#FDF8EC] px-4 py-3 text-sm text-[#082738]/70 sm:px-6 lg:px-10">
                  <span>© {new Date().getFullYear()} ClauseGraph</span>
                  <nav className="flex items-center gap-6">
                    <Link
                      to="/terms"
                      className="hover:text-[#082738] hover:underline underline-offset-4"
                    >
                      Terms
                    </Link>
                    <Link
                      to="/privacy"
                      className="hover:text-[#082738] hover:underline underline-offset-4"
                    >
                      Privacy
                    </Link>
                    <Link
                      to="/refund"
                      className="hover:text-[#082738] hover:underline underline-offset-4"
                    >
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
