import type { CSSProperties, ReactNode } from "react";

// Wraps a sale page inside the new design. The sale pages size themselves to the screen minus the shell
// (old design: 100 px of top bar and padding, 241 px sidebar); the new design's shell is
// 72 px header + 2 x 24 px padding = 120 px tall and its sidebar is 260 px wide.
const NEW_SHELL = { "--sale-shell-offset": "120px", "--sale-sidebar": "260px" } as CSSProperties;

export function SaleFrame({ children }: { children: ReactNode }) {
  // data-sale-tone: the new design is light, so the sale pages use their light board here (PK, 18-12-2026)
  return (
    <div style={NEW_SHELL} data-sale-tone="light">
      {children}
    </div>
  );
}
