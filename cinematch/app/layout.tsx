import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SessionStarter from "./SessionStarter";
import NavMovieSearch from "./NavMovieSearch";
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

        {/* Search results and both pages use the same visitor collection. */}
        <CollectionsProvider>
          <header className="border-b">
            <nav
              aria-label="Main navigation"
              className="relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 px-4 py-2 sm:grid-cols-[auto_1fr_auto]"
            >
              <Link href="/" className="text-lg font-semibold">
                CineMatch
              </Link>

              <div className="col-span-2 row-start-2 flex justify-center sm:col-span-1 sm:col-start-2 sm:row-start-1">
                <NavMovieSearch />
              </div>

              <ul className="col-start-2 row-start-1 flex gap-4 sm:col-start-3">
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

          {children}
        </CollectionsProvider>
      </body>
    </html>
  );
}
