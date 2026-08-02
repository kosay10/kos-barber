import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KOS — New Barber Experience | תספורת פרטית עד הבית",
  description: "מגיעים אליך בלוד והסביבה. תספורת גברים מדויקת ואישית ברוגע של הבית שלך. ספר משנה 2020 · הזמנת תור אונליין.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500;700;800;900&family=Heebo:wght@400;500;700;800;900&family=Rubik:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
