import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Auto Fast — MC LSM",
  icons: { icon: "/01-icon-MC-.ico" },
};

// Root layout for the new back office design ("design ใหม่"). It is a separate root layout (see app/(lsm)/layout.tsx
// for the old one) because the two designs use different CSS that would clash: the new design is Tailwind,
// loaded unchanged from the original (public/new-design/css/app.css, with its fonts in public/new-design/media).
// Switching between the two root layouts reloads the whole page, so only one design's CSS is ever loaded.
// The html classes are the original's next/font classes; app.css defines the font variables on them.
export default function NewDesignLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th" className="o9_LIa_variable _0bjUvq_variable h-full antialiased">
      <head>
        {/* eslint-disable-next-line @next/next/no-css-tags -- the original's CSS file, loaded unchanged */}
        <link rel="stylesheet" href="/new-design/css/app.css" />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
