import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "../components/app-shell";

export const metadata: Metadata = {
  title: {
    default: "Groundhog-Day",
    template: "%s | Groundhog-Day"
  },
  description:
    "A governed adversarial self-correction runtime for fragile browser workflows.",
  metadataBase: new URL("https://groundhog-day.example.com")
};

export const viewport: Viewport = {
  themeColor: "#120d0a",
  colorScheme: "dark"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
