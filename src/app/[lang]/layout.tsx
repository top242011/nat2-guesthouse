import type { Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import { langs, type Lang } from "@/lib/i18n";
import "../globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#faf7f2" };

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <html lang={lang as Lang} className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
