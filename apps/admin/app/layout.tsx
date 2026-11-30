import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@deeds/ui/styles.css";

export const metadata: Metadata = {
  title: "Deeds Admin",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
