import { Noto_Sans_Thai, Inter } from "next/font/google";
import "./globals.css";
import LayoutContent from "../components/LayoutContent"; 

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const noto = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata = {
  title: "Learnify",
  description: "Registration System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th" className={`${inter.variable} ${noto.variable}`}>
      <body className="bg-[#f8fafc] text-slate-800 font-sans antialiased">
        <LayoutContent>
          {children}
        </LayoutContent>
      </body>
    </html>
  );
}