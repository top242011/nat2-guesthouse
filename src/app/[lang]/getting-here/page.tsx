import { BusFront, CarTaxiFront, TrainFront, TriangleAlert, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { PageShell } from "@/components/PageShell";
import { TaxiCard } from "@/components/TaxiCard";
import { addressLine, mapsUrl } from "@/lib/facts";
import { getMessages, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata((await params).lang, "gettingHere");
}

export default async function GettingHere({ params }: Props) {
  const { lang } = await params;
  const t = getMessages(lang).getting;
  const routes = [
    { id: "bkk", icon: BusFront, ...t.bkk, note: t.bkk.hours, warn: t.bkk.check },
    { id: "dmk", icon: CarTaxiFront, ...t.dmk, note: null, warn: null },
    { id: "mrt", icon: TrainFront, ...t.mrt, note: null, warn: null },
  ];
  return (
    <PageShell lang={lang} page="gettingHere">
      <PageHead title={t.h1} lead={t.lead} />
      <div className="wrap section-tight getting">
        <div className="getting-routes">
          {routes.map(({ id, icon: Icon, h2, steps, note, warn }) => (
            <section key={id} id={id} className="card card-pad" aria-labelledby={`${id}-h`}>
              <Icon size={30} aria-hidden="true" className="route-icon" />
              <h2 id={`${id}-h`}>{h2}</h2>
              <ol className="steps">
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {note && <p className="route-note">{note}</p>}
              {warn && (
                <p className="warn">
                  <TriangleAlert size={20} aria-hidden="true" />
                  <span>{warn}</span>
                </p>
              )}
            </section>
          ))}
        </div>
        <div className="getting-side">
          <TaxiCard lang={lang} />
          <section aria-labelledby="address-h" className="address-block">
            <h2 id="address-h">{t.addressH2}</h2>
            <address>{addressLine(lang)}</address>
            <a className="btn btn-outline" href={mapsUrl} rel="noopener">
              <MapPin size={18} aria-hidden="true" />
              {t.map}
            </a>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
