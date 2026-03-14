import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/shared/Navbar";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Arcade Hub",
    template: "%s | Arcade Hub",
  },
  description: "Play Wordle, Sudoku, and Battleship — daily puzzles, live leaderboards, real-time multiplayer.",
  keywords: ["wordle", "sudoku", "battleship", "puzzle", "games", "daily"],
  openGraph: {
    title: "Arcade Hub",
    description: "Play Wordle, Sudoku, and Battleship",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
