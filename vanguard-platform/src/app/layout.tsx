import "./globals.css";
// import { GeistSans } from 'geist/font/sans'; // Ensure you have this package installed

export const metadata = {
  title: "Vanguard Global Core",
  description: "Vanguard Company Master Architecture",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className={`antialiased bg-background text-foreground`}>
        {children}
      </body>
    </html>
  );
}
