import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Clínica Nova · Odontología estética y medicina facial en Palermo",
  description:
    "Clínica Nova combina odontología estética y medicina facial no invasiva en Palermo, Buenos Aires. Reservá tu turno online en menos de un minuto.",
  icons: { icon: "/icon.svg" },
};

export const viewport = {
  themeColor: "#f7f5ef",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-AR" className={`${fraunces.variable} ${inter.variable}`}>
      {/*
        Proyecto de portfolio ficticio: "Clínica Nova" no es una clínica real.
        Todo el contenido (profesionales, testimonios, disponibilidad) es de
        ejemplo y el sistema de turnos es una simulación 100% frontend.
      */}
      <body>{children}</body>
    </html>
  );
}
