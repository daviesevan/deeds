import { QueryProvider } from "@deeds/ui";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@deeds/ui/styles.css";

export const metadata: Metadata = {
  title: "Deeds — Document intelligence inside Kenya",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
