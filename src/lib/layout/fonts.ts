import {
  Funnel_Display,
  Funnel_Sans,
  DM_Mono,
  Bungee,
} from "next/font/google";

export const funnelDisplay = Funnel_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-funnel-display",
  display: "swap",
});

export const funnelSans = Funnel_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-funnel-sans",
  display: "swap",
});

export const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono-face",
  display: "swap",
});

export const bungee = Bungee({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bungee-face",
  display: "swap",
});

export const fontClassNames = `${funnelDisplay.variable} ${funnelSans.variable} ${dmMono.variable} ${bungee.variable}`;
