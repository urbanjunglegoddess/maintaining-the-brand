import type { Metadata } from "next";


export const metadata: Metadata = {
  title: {
    default: "Design System Workbook",
    template: "%s · Design System Workbook",
  },
  description:
    "A guided builder for defining foundations, components, accessibility, governance, and maintenance in one living design system — then exporting it as tokens, code, docs, and a print-ready workbook.",
};

/**
 * Applies the stored theme before first paint so a dark-mode reader never
 * sees a flash of the light palette.
 */
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('dsw:theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/design-system.css" />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:px-4 focus:py-2"
          style={{ background: "var(--action-primary)", color: "#fff" }}
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
