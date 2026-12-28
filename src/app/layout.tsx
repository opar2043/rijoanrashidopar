import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import AuthProvider from "./(AuthCompo)/AuthProvider";
import MotionProvider from "@/components/motion/MotionProvider";
import GrainOverlay from "@/components/effects/GrainOverlay";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rijoan Rashid Opar — Software Engineer",
  description: "Rijoan Rashid Opar is a Software Engineer building fast, reliable web and mobile products.",
  icons: {
    icon: "https://i.ibb.co.com/d04tyjNw/opar-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col antialiased relative overflow-x-hidden" suppressHydrationWarning>
        <GrainOverlay />

        <main className="flex-1">
          <MotionProvider>
            <AuthProvider>
              <Toaster position="top-center" theme="dark" richColors />
              {children}
            </AuthProvider>
          </MotionProvider>
        </main>
      </body>
    </html>
  );
}
