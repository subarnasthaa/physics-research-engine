import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Free Physics Research Engine — Search arXiv, INSPIRE-HEP & CORE",
  description: "Search millions of physics research papers from arXiv, INSPIRE-HEP, and CORE. Free, open access, no login required. Browse quantum mechanics, astrophysics, particle physics and more.",
  keywords: ["physics", "research", "arXiv", "INSPIRE-HEP", "open access", "quantum mechanics", "astrophysics", "particle physics", "free papers", "academic search"],
  authors: [{ name: "Free Physics Research Engine" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Free Physics Research Engine",
    description: "Search millions of physics research papers — completely free and open access",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
