import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GNAI AI — Audio",
  description: "Drop an audio file to analyze it.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style
          id="font-inter"
          precedence="default"
          href="inter-font.css"
          dangerouslySetInnerHTML={{ __html: `
        :root {
          --font-inter: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        html,
        html * {
          font-family: var(--font-inter);
        }
      ` }}
        />
      </head>
      <body className="min-h-full text-zinc-800">
        <div className="" aria-hidden="true">
          {children}
        </div>
      </body>
    </html>
  );
}
