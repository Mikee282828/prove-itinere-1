import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "./ui/navbar";
import { Footer } from "./ui/footer";

export const metadata: Metadata = {
  title: "SFT",
  description: "Sito prova vendita biglietti treno",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode; }>) {
  return (
    <html lang="it">
      <body
        className={`antialiased`}
      >
        <div className="min-h-screen flex flex-col">
          <Navbar />
          {children}
          <Footer />

        </div>
      </body>
    </html>
  );
}
