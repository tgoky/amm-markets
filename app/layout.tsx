import { Providers } from "@/components/providers";
import { Manrope } from "next/font/google";
import "./globals.css";

// Remove the variable configuration and just export the font
const manrope = Manrope({ 
  subsets: ["latin"], 
  display: "swap",
});

export const metadata = {
  title: "MamoMarket | Premium Prediction Markets",
  description: "Trade on the outcome of future events with USDC.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      {/* Pass manrope.className directly into the body's class list */}
      <body className={`bg-[#000000] text-white antialiased selection:bg-zinc-800 selection:text-white ${manrope.className}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}