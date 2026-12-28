import type { Metadata } from "next";
import "@/styles/theme.css";
import { fontClassNames } from "@/lib/layout/fonts";
import { AuthProvider } from "@/lib/auth/AuthProvider";

export const metadata: Metadata = {
  title: "BAYONDY",
  description: "Fòmasyon videyo an kreyòl ayisyen",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ht"
      suppressHydrationWarning
      className={`light ${fontClassNames}`}
    >
      <body className="min-h-screen grid-bg text-[#141414] font-sans antialiased flex flex-col">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
