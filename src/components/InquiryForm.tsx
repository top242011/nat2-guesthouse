"use client";
import { useEffect, useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { CopyButton } from "./CopyButton";

export type InquiryProps = {
  lang: "en" | "th";
  t: Record<
    | "checkIn" | "checkOut" | "guests" | "room" | "anyRoom" | "arrival" | "arrivalHint" | "lateWarn"
    | "dateWarn" | "messageLabel" | "greeting" | "lineCheckIn" | "lineCheckOut" | "lineGuests"
    | "lineRoom" | "lineArrival" | "closing" | "blank" | "send" | "copy" | "copied" | "failed"
    | "messenger" | "messengerHint" | "call" | "whatsapp" | "line" | "noScript",
    string
  >;
  rooms: { id: string; name: string }[];
  phones: { display: string; tel: string }[];
  whatsapp: string;
  lineId: string;
  messengerUrl: string;
  checkInHours: { from: string; to: string };
};

const formatDate = (value: string, lang: "en" | "th") =>
  new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );

/**
 * Writes a message for the guest to send themselves. Deliberately not a <form>:
 * nothing typed here can be submitted anywhere, and nothing is stored.
 */
export function InquiryForm({ lang, t, rooms, phones, whatsapp, lineId, messengerUrl, checkInHours }: InquiryProps) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");
  const [room, setRoom] = useState("");
  const [arrival, setArrival] = useState("");

  // "Ask about this room" links anywhere on the page choose the room here.
  useEffect(() => {
    const pick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLElement>("[data-room]");
      if (link?.dataset.room) setRoom(link.dataset.room);
    };
    document.addEventListener("click", pick);
    return () => document.removeEventListener("click", pick);
  }, []);

  const roomLabel = rooms.find((r) => r.id === room)?.name ?? t.anyRoom;
  const line = (template: string, value: string) => template.replace("{value}", value || t.blank);
  const message = [
    t.greeting,
    line(t.lineCheckIn, checkIn && formatDate(checkIn, lang)),
    line(t.lineCheckOut, checkOut && formatDate(checkOut, lang)),
    line(t.lineGuests, guests),
    line(t.lineRoom, roomLabel),
    line(t.lineArrival, arrival),
    t.closing,
  ].join("\n");

  const late = arrival !== "" && (arrival < checkInHours.from || arrival > checkInHours.to);
  const badDates = checkIn !== "" && checkOut !== "" && checkOut <= checkIn;
  const encoded = encodeURIComponent(message);
  const lineUrl = lineId.startsWith("@")
    ? `https://line.me/R/oaMessage/${encodeURIComponent(lineId)}/?${encoded}`
    : `https://line.me/ti/p/~${encodeURIComponent(lineId)}`;
  const copyNow = () => void navigator.clipboard?.writeText(message).catch(() => {});

  return (
    <div className="inquiry">
      <div className="fields">
        <label>
          <span>{t.checkIn}</span>
          <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} autoComplete="off" />
        </label>
        <label>
          <span>{t.checkOut}</span>
          <input
            type="date"
            value={checkOut}
            min={checkIn || undefined}
            onChange={(e) => setCheckOut(e.target.value)}
            autoComplete="off"
            aria-describedby="date-warn"
          />
        </label>
        <label>
          <span>{t.guests}</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={20}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            autoComplete="off"
          />
        </label>
        <label>
          <span>{t.arrival}</span>
          <input
            type="time"
            value={arrival}
            onChange={(e) => setArrival(e.target.value)}
            autoComplete="off"
            aria-describedby="arrival-hint"
          />
        </label>
        <div className="field-wide">
          <label htmlFor="ask-room">{t.room}</label>
          <select id="ask-room" value={room} onChange={(e) => setRoom(e.target.value)}>
            <option value="">{t.anyRoom}</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <p id="arrival-hint" className="field-wide hint" role="status">
          {late ? <strong>{t.lateWarn}</strong> : t.arrivalHint}
        </p>
        <p id="date-warn" className="field-wide hint" role="status">
          {badDates && <strong>{t.dateWarn}</strong>}
        </p>
      </div>

      <div className="outbox">
        <label htmlFor="ask-message">{t.messageLabel}</label>
        <textarea id="ask-message" readOnly rows={9} value={message} />
        <noscript>
          <p className="hint">{t.noScript}</p>
        </noscript>
        <h3>{t.send}</h3>
        <div className="send">
          <CopyButton text={message} label={t.copy} done={t.copied} failed={t.failed} />
          <a className="btn btn-outline" href={messengerUrl} target="_blank" rel="noopener" onClick={copyNow}>
            <MessageCircle size={18} aria-hidden="true" />
            {t.messenger}
          </a>
          {whatsapp && (
            <a className="btn btn-outline" href={`https://wa.me/${whatsapp}?text=${encoded}`} target="_blank" rel="noopener">
              <MessageCircle size={18} aria-hidden="true" />
              {t.whatsapp}
            </a>
          )}
          {lineId && (
            <a className="btn btn-outline" href={lineUrl} target="_blank" rel="noopener" onClick={copyNow}>
              <MessageCircle size={18} aria-hidden="true" />
              {t.line}
            </a>
          )}
          {phones.map((phone) => (
            <a key={phone.tel} className="btn btn-outline" href={`tel:${phone.tel}`}>
              <Phone size={18} aria-hidden="true" />
              {t.call.replace("{phone}", phone.display)}
            </a>
          ))}
        </div>
        <p className="hint">{t.messengerHint}</p>
      </div>
    </div>
  );
}
