import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Familien-Dashboard",
  description: "Der zentrale Ort für alles, was heute wichtig ist.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
