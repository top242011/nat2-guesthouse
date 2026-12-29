import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { FactsTable } from "@/components/FactsTable";
import { PageHead } from "@/components/PageHead";
import { PageShell } from "@/components/PageShell";
import { faqItems } from "@/lib/facts";
import { getMessages, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { faqPage } from "@/lib/schema";
import { href } from "@/lib/urls";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata((await params).lang, "faq");
}

export default async function FaqPage({ params }: Props) {
  const { lang } = await params;
  const t = getMessages(lang);
  return (
    <PageShell lang={lang} page="faq" schema={[faqPage(lang)]}>
      <PageHead title={t.faq.h1} lead={t.faq.lead} />
      <div className="wrap section-tight two-col two-col-faq">
        <div className="faq">
          {faqItems(lang).map((item, i) => (
            <details key={item.id} id={item.id} open={i === 0}>
              <summary>
                <h2>{item.q}</h2>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
        <div>
          <FactsTable lang={lang} />
          <p>
            <a className="more" href={href(lang, "home", "#inquire")}>
              {t.inquire.h2} <ArrowRight size={18} aria-hidden="true" />
            </a>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
