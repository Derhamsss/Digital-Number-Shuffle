import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Number Shuffle",
  description: "Random presentation order selector for five groups.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
