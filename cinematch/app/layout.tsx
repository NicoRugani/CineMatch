import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SessionStarter from "./SessionStarter";
import Link from "next/link";
import { CollectionsProvider } from "./CollectionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cinematch",
  description: "Discover movies and keep track of your favorites with Cinematch.",
};

/** Supplies the shared header, navigation, and session startup for every page. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="icon" href="/favicon.ico" />
        <title>CineMatch</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist+Mono&family=Geist+Sans&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SessionStarter />
        <header className="flex items-center justify-between border-b px-4 py-2">
          <h1 className="text-lg font-semibold">CineMatch</h1>
          <nav>
            <ul className="flex gap-4">
              <li>
                <Link href="/" className="text-blue-500 hover:underline">
                  Discover
                </Link>
              </li>
              <li>
                <Link href="/profile" className="text-blue-500 hover:underline">
                  Profile
                </Link>
              </li>
            </ul>
          </nav>
        </header>
        {/* Discover and Profile share this collection for the browser visit. */}
        <CollectionsProvider>{children}</CollectionsProvider>
      </body>
    </html>
  );
}
