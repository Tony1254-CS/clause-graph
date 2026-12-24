import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { ThemeProvider } from "@/components/theme-provider";

const themeInitScript = `(function(){try{document.documentElement.classList.remove('dark');}catch(e){}})();`;

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FDF8EC] px-6 text-[#082738]">
      <div className="max-w-md text-center">
        <p className="font-editorial text-[64px] leading-none text-[#082738]">404</p>
        <h1 className="font-editorial mt-4 text-2xl text-[#082738]">Page not found</h1>
        <p className="mt-2 text-base leading-6 text-[#082738]/75">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-8">
          <Link to="/" className="coastal-pill-btn">
            Return home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FDF8EC] px-6 text-[#082738]">
      <div className="max-w-md rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC] p-8 text-center">
        <h1 className="font-editorial text-2xl text-[#082738]">This page didn&apos;t load</h1>
        <p className="mt-2 text-base leading-6 text-[#082738]/75">
          {(error instanceof Error ? error.message : "Unexpected error") ||
            "Something went wrong on our end. You can try refreshing or head back home."}
        </p>
        {import.meta.env.DEV && error instanceof Error && error.stack && (
          <div className="mt-4 max-h-48 overflow-auto rounded-2xl border border-[#DEDBD1] bg-[#EEEBE5] p-3 text-left font-mono text-xs text-[#082738]">
            {error.stack}
          </div>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="coastal-pill-btn"
          >
            Try again
          </button>
          <a href="/" className="coastal-pill-outline">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "ClauseGraph" },
      { title: "ClauseGraph — Legal Compliance Blast Radius" },
      { property: "og:title", content: "ClauseGraph — Legal Compliance Blast Radius" },
      { name: "twitter:title", content: "ClauseGraph — Legal Compliance Blast Radius" },
      {
        name: "description",
        content:
          "Simulate the blast radius of proposed regulations across your contract portfolio. Purpose-built for compliance officers and general counsel.",
      },
      {
        property: "og:description",
        content:
          "Simulate the blast radius of proposed regulations across your contract portfolio. Purpose-built for compliance officers and general counsel.",
      },
      {
        name: "twitter:description",
        content:
          "Simulate the blast radius of proposed regulations across your contract portfolio. Purpose-built for compliance officers and general counsel.",
      },
      { property: "og:image", content: "/og-cover.jpg" },
      { name: "twitter:image", content: "/og-cover.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
      { name: "theme-color", content: "#BDE1F5" },
      { name: "apple-mobile-web-app-title", content: "ClauseGraph" },
      { name: "application-name", content: "ClauseGraph" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/icon-16.png" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/icon-32.png" },
      { rel: "icon", type: "image/png", sizes: "48x48", href: "/icon-48.png" },
      { rel: "icon", type: "image/png", sizes: "96x96", href: "/icon-96.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/icon-180.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Young+Serif&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Outlet />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
