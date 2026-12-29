import type { Metadata } from "next";
import { DistanceTable } from "@/components/DistanceTable";
import { FilterGroup } from "@/components/FilterGroup";
import { PageHead } from "@/components/PageHead";
import { PageShell } from "@/components/PageShell";
import { Picture } from "@/components/Picture";
import { Postmark } from "@/components/Postmark";
import { food, sights } from "@/data/places";
import { getMessages, range, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { href } from "@/lib/urls";
import { distanceLabel } from "@/lib/walks";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata((await params).lang, "neighborhood");
}

export default async function Neighborhood({ params }: Props) {
  const { lang } = await params;
  const t = getMessages(lang);
  const n = t.neighborhood;
  const views = ["area-khaosan", "area-democracy", "area-grand-palace"] as const;
  return (
    <PageShell lang={lang} page="neighborhood">
      <PageHead title={n.h1} lead={n.lead} />

      <div className="wrap section-tight">
        <FilterGroup
          label={n.tabsLabel}
          options={[
            { value: "all", label: n.tabAll },
            { value: "sights", label: n.tabSights },
            { value: "food", label: n.tabFood },
            { value: "transit", label: n.tabTransit },
          ]}
        >
          <section className="panel" data-panel="sights" aria-labelledby="sights-h">
            <h2 id="sights-h">{n.sightsH2}</h2>
            <div className="views">
              {views.map((view) => (
                <Picture key={view} name={view} lang={lang} sizes="(min-width: 48rem) 22rem, 100vw" className="view-img" />
              ))}
            </div>
            <ul className="walks walks-long">
              {sights.map((place) => {
                const copy = t.places[place.id as keyof typeof t.places];
                return (
                  <li key={place.id}>
                    <Postmark minutes={range(place.minutes)} unit={n.postmark} />
                    <div>
                      <h3>{copy.name}</h3>
                      <p className="walk-meta">
                        {distanceLabel(place, lang)}
                        <span className="sr-only">
                          , {range(place.minutes)} {n.postmark}
                        </span>
                      </p>
                      <p>{copy.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <DistanceTable lang={lang} />
            <p className="muted">{n.paceNote}</p>
          </section>

          <section className="panel" data-panel="food" aria-labelledby="food-h">
            <h2 id="food-h">{n.foodH2}</h2>
            <p className="section-intro">{n.foodIntro}</p>
            <div className="split">
              <Picture name="area-food" lang={lang} sizes="(min-width: 56rem) 28rem, 100vw" className="view-img" />
              <ul className="spots">
                {food.map((id) => (
                  <li key={id}>
                    <h3>{t.foodSpots[id].name}</h3>
                    <p>{t.foodSpots[id].text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="panel" data-panel="transit" aria-labelledby="transit-h">
            <h2 id="transit-h">{n.transitH2}</h2>
            <ul className="routes">
              {[t.getting.mrt, t.getting.bkk, t.getting.dmk].map((route) => (
                <li key={route.h2} className="card card-pad">
                  <h3>{route.h2}</h3>
                  <p>{route.short}</p>
                </li>
              ))}
            </ul>
            <p>
              <a className="more" href={href(lang, "gettingHere")}>
                {n.transitLink}
              </a>
            </p>
          </section>
        </FilterGroup>
      </div>
    </PageShell>
  );
}
