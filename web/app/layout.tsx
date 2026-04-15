import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sistema de Gestão Empresarial",
  description: "Sistema completo para gestão de clientes, produtos e pedidos com integração ao Supabase",
  keywords: ["gestão", "clientes", "produtos", "pedidos", "supabase"],
  authors: [{ name: "Desenvolvedor" }],
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="h-full">
        {children}
        {/* <Toaster position="top-right" /> */}
        <script src="/dist/js/modules/09-pedido-pesquisa-impressao.js" defer></script>
      </body>
    </html>
  );
}