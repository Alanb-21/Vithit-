import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VITHIT Pulse",
  description: "Distribution and demand-forecasting cockpit — demo concept.",
};

// ponytail: inline pre-paint script applies the saved theme before first paint
// so there is no light/dark flash. Dark is the default; "light" is the only
// override. Add a cookie only if this ever needs to be known server-side.
const noFlashTheme =
  "try{var t=localStorage.getItem('vh-theme');document.documentElement.dataset.theme=t==='light'?'light':'dark';}catch(e){document.documentElement.dataset.theme='dark';}";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" className={`${inter.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
