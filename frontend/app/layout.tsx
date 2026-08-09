import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Zumbi — imprensa, raça e memória",
  description:
    "Buscador de matérias da imprensa brasileira sobre a população negra.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <Header />
        {children}
        <footer className="demo-note shell">
          Demonstração de interface · conteúdo ilustrativo baseado no perfil do
          acervo.
        </footer>
      </body>
    </html>
  );
}
