import { name, taxiAddressTh } from "@/config/property";
import { orderedPhones } from "@/lib/facts";
import { getMessages, type Lang } from "@/lib/i18n";
import { CopyButton } from "./CopyButton";
import { Postbox } from "./Postbox";

/** A postcard in Thai that a guest holds up to a driver. */
export function TaxiCard({ lang }: { lang: Lang }) {
  const t = getMessages(lang).taxi;
  return (
    <section aria-labelledby="taxi-h" className="postcard" id="taxi-card">
      <div className="airmail" aria-hidden="true" />
      <div className="postcard-body">
        <h2 id="taxi-h">{t.h2}</h2>
        <div className="stamp" aria-hidden="true">
          <Postbox className="h-12 w-9" />
        </div>
        <div lang="th" className="postcard-th">
          <p>{t.please}</p>
          <p className="postcard-name">{name.th}</p>
          <p className="postcard-address">{taxiAddressTh}</p>
          <p>โทร {orderedPhones.map((p) => p.display).join(" / ")}</p>
        </div>
        <p className="muted">{t.meaning}</p>
        <CopyButton text={taxiAddressTh} label={t.copy} done={t.copied} failed={t.failed} />
      </div>
    </section>
  );
}
