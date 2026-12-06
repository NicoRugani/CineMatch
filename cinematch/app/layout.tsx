import type { Metadata } from "next";
import Image from "next/image";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavMovieSearch from "./NavMovieSearch";
import Link from "next/link";
import { CollectionNavigation, CollectionsProvider } from "./CollectionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CineMatch",
  description: "Discover movies and keep track of your favorites with Cinematch.",
};

/** Supplies the shared header, navigation, and session startup for every page. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">

        {/* Search results and both pages use the same visitor collection. */}
        <CollectionsProvider>
          <CollectionNavigation>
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
          </CollectionNavigation>

          {children}
        </CollectionsProvider>
        <footer className="mt-auto border-t">
          <section aria-labelledby="credits-heading" className="mx-auto max-w-6xl space-y-2 px-5 py-6 text-sm">
            <a href="https://www.themoviedb.org" className="inline-block">
              <Image src="/tmdb-logo.svg" width={77} height={10} alt="The Movie Database (TMDB)" />
            </a>
            <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          </section>
        </footer>
      </body>
    </html>
  );
}
