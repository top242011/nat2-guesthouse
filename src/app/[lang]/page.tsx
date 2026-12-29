import { ArrowRight, Check, X } from "lucide-react";
import type { Metadata } from "next";
import { FactsTable } from "@/components/FactsTable";
import { InquirySection } from "@/components/InquirySection";
import { JsonLd } from "@/components/JsonLd";
import { PageShell } from "@/components/PageShell";
import { Picture } from "@/components/Picture";
import { Postmark } from "@/components/Postmark";
import { RoomList } from "@/components/RoomList";
import { cafeName, policies } from "@/config/property";
import { sights } from "@/data/places";
import { faqItems } from "@/lib/facts";
import { getMessages, range, type Lang } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { amenityKeys, lodging } from "@/lib/schema";
import { href } from "@/lib/urls";
import { distanceLabel } from "@/lib/walks";

type Props = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata((await params).lang, "home");
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  const t = getMessages(lang);
  const near = ["khaosan", "democracy", "grandPalace", "watBowon"].map((id) => sights.find((p) => p.id === id)!);
  const homeFaq = faqItems(lang).filter((f) => ["khaosan", "quiet", "bathroom", "luggage"].includes(f.id));
  const gallery = [
    { image: "pool-table", title: t.food.poolH3, text: t.food.poolText },
    { image: "dining-room", title: cafeName === "unconfirmed" ? t.food.restaurantH3 : cafeName, text: t.food.restaurantText },
  ] as const;

  return (
    <PageShell lang={lang} page="home">
      <section className="hero" aria-labelledby="hero-h">
        <Picture name="hero" lang={lang} sizes="(min-width: 60rem) 58vw, 100vw" className="hero-img" priority />
        <div className="wrap hero-text">
          <div className="kicker">{t.hero.kicker}</div>
          <h1 id="hero-h">{t.hero.h1}</h1>
          <ul className="badges" aria-label={t.hero.badgesLabel}>
            {Object.values(t.hero.badges).map((badge) => (
              <li key={badge}>{badge}</li>
            ))}
          </ul>
          <div className="hero-cta">
            <a href="#rooms" className="btn btn-primary">
              {t.hero.checkRooms}
            </a>
            <a href={href(lang, "gettingHere")} className="btn btn-light">
              {t.hero.howToGet}
            </a>
          </div>
        </div>
      </section>

      <div className="wrap intro">
        <p className="lead" data-lead="">
          {t.hero.lead}
        </p>
      </div>

      <section aria-label={t.strip.label} className="wrap">
        <ul className="strip">
          {(["khaosan", "palace", "democracy", "onsite"] as const).map((key) => (
            <li key={key}>
              <strong>{t.strip[key].value}</strong>
              <span>{t.strip[key].label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="rooms" className="section reveal" aria-labelledby="rooms-h">
        <div className="wrap">
          <h2 id="rooms-h">{t.rooms.h2}</h2>
          <p className="section-intro">{t.rooms.homeIntro}</p>
          <RoomList lang={lang} />
          <p>
            <a className="more" href={href(lang, "rooms")}>
              {t.rooms.allRooms} <ArrowRight size={18} aria-hidden="true" />
            </a>
          </p>
        </div>
      </section>

      <section id="food" className="section section-paper reveal" aria-labelledby="food-h">
        <div className="wrap">
          <h2 id="food-h">{t.food.h2}</h2>
          <p className="section-intro">{t.food.intro}</p>
          <div className="gallery">
            {gallery.map((item) => (
              <article key={item.image} className="card">
                <Picture name={item.image} lang={lang} sizes="(min-width: 48rem) 40rem, 100vw" className="gallery-img" />
                <div className="card-pad">
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="windows">
            <Picture name="dining-window" lang={lang} sizes="(min-width: 48rem) 22rem, 80vw" className="round-window" />
            <Picture name="cafe-interior" lang={lang} sizes="(min-width: 48rem) 40rem, 100vw" className="room-photo" />
          </div>
          <div className="notes">
            <article className="note">
              <h3>{t.food.gardenH3}</h3>
              <p>{t.food.gardenText}</p>
            </article>
            <article className="note">
              <h3>{t.food.bagsH3}</h3>
              <p>{t.food.bagsText}</p>
            </article>
          </div>
          <h3 className="list-h">{t.food.listH3}</h3>
          <ul className="amenities">
            {amenityKeys.map((key) => (
              <li key={key}>
                <Check size={18} aria-hidden="true" />
                {t.amenities[key]}
              </li>
            ))}
            {(["lift", "pets"] as const).map((key) => {
              const value = policies[key];
              if (value === "unconfirmed") return null;
              const Icon = value === "yes" ? Check : X;
              return (
                <li key={key} className={value === "no" ? "amenity-no" : undefined}>
                  <Icon size={18} aria-hidden="true" />
                  {t.amenities[key]}: {value === "yes" ? t.amenities.yes : t.amenities.none}
                </li>
              );
            })}
            <li className="amenity-no">
              <X size={18} aria-hidden="true" />
              {t.amenities.parking}: {t.amenities.none}
            </li>
          </ul>
        </div>
      </section>

      <section className="section reveal" aria-labelledby="hood-h">
        <div className="wrap">
          <h2 id="hood-h">{t.neighborhood.h2}</h2>
          <p className="section-intro">{t.neighborhood.homeIntro}</p>
          <ul className="walks">
            {near.map((place) => (
              <li key={place.id}>
                <Postmark minutes={range(place.minutes)} unit={t.neighborhood.postmark} />
                <div>
                  <h3>{t.places[place.id as keyof typeof t.places].name}</h3>
                  <p>
                    {distanceLabel(place, lang)}
                    <span className="sr-only">
                      , {range(place.minutes)} {t.neighborhood.postmark}
                    </span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p>
            <a className="more" href={href(lang, "neighborhood")}>
              {t.neighborhood.homeLink} <ArrowRight size={18} aria-hidden="true" />
            </a>
          </p>
        </div>
      </section>

      <section className="section section-paper reveal" aria-labelledby="getting-h">
        <div className="wrap">
          <h2 id="getting-h">{t.getting.h2}</h2>
          <p className="section-intro">{t.getting.homeIntro}</p>
          <ul className="routes">
            {[t.getting.bkk, t.getting.dmk, t.getting.mrt].map((route) => (
              <li key={route.h2} className="card card-pad">
                <h3>{route.h2}</h3>
                <p>{route.short}</p>
              </li>
            ))}
          </ul>
          <p>
            <a className="more" href={href(lang, "gettingHere")}>
              {t.getting.homeLink} <ArrowRight size={18} aria-hidden="true" />
            </a>
          </p>
        </div>
      </section>

      <InquirySection lang={lang} />

      <section className="section reveal" aria-labelledby="facts-h">
        <div className="wrap two-col">
          <div>
            <h2 id="facts-h">{t.facts.h2}</h2>
            <FactsTable lang={lang} />
          </div>
          <div>
            <h2>{t.faq.h2}</h2>
            <div className="faq">
              {homeFaq.map((item) => (
                <details key={item.id}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <p>
              <a className="more" href={href(lang, "faq")}>
                {t.faq.all} <ArrowRight size={18} aria-hidden="true" />
              </a>
            </p>
          </div>
        </div>
      </section>

      <JsonLd data={lodging(lang)} />
    </PageShell>
  );
}
