import { PartyPopper, Printer } from "lucide-react";

import type { GuestGuide } from "~/content/schema";
import type { AccessInfo, StayView } from "~/lib/admin.server";
import { QrCode, wifiQrValue } from "../qr-code";
import { Button } from "../ui/button";

/**
 * /admin?view=sign: a printable welcome sign for the fridge or the
 * nightstand. Two numbered steps, like transit signage: join the Wi-Fi (a
 * Wi-Fi QR phones offer to join), then open the guide. The guide QR points
 * at the site, or at one stay's private link in invite mode.
 */
export function WelcomeSign({
  guest,
  access,
  stays,
  stayId,
  welcome = false,
}: {
  guest: GuestGuide;
  access: AccessInfo;
  stays: StayView[];
  stayId: string | null;
  /** Just finished setup: say the guide is open. */
  welcome?: boolean;
}) {
  const usable = stays.filter((s) => s.status === "active" || s.status === "upcoming");
  const stay =
    access.mode === "invite"
      ? (usable.find((s) => s.id === stayId) ?? usable.find((s) => s.status === "active") ?? usable[0])
      : undefined;
  const guideUrl = stay?.link ?? `${access.origin}/`;
  const needsStay = access.mode === "invite" && !stay;
  const shortUrl = access.origin.replace(/^https?:\/\//, "");

  return (
    <div className="doc-enter mx-auto w-full max-w-4xl px-5 pt-8 pb-16 sm:px-8 sm:pt-12">
      {welcome ? (
        <output className="mb-8 flex items-center gap-3 rounded-lg bg-signal px-5 py-4 font-semibold text-plate print:hidden">
          <PartyPopper className="size-5 shrink-0" aria-hidden="true" />
          <span>
            {guest.title} is open.{" "}
            <a href="/" className="underline underline-offset-4">
              See it as a guest
            </a>
          </span>
        </output>
      ) : null}
      <header className="flex flex-col gap-4 print:hidden sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="sign-tag w-fit">Manage</p>
          <h1 className="font-heading text-5xl leading-none">Welcome sign</h1>
          <p className="max-w-[60ch] text-muted-foreground">
            Print this and put it where guests land: the fridge, the entry table, the nightstand.
            {access.mode === "network" ? " Guests join the Wi-Fi first, then the guide opens on it." : null}
          </p>
        </div>
        <Button type="button" onClick={() => window.print()} disabled={needsStay}>
          <Printer data-icon="inline-start" />
          Print
        </Button>
      </header>

      {access.mode === "invite" && usable.length > 1 ? (
        <nav aria-label="Choose a stay" className="mt-6 flex flex-wrap items-center gap-2 print:hidden">
          <span className="sign-label text-[0.65rem] text-muted-foreground">Link for</span>
          {usable.map((s) => (
            <Button key={s.id} asChild size="sm" variant={s.id === stay?.id ? "default" : "outline"}>
              <a href={`/admin?view=sign&stay=${s.id}`}>{s.label}</a>
            </Button>
          ))}
        </nav>
      ) : null}

      {needsStay ? (
        <p className="mt-8 rounded-md border border-dashed p-6 text-muted-foreground">
          In invite mode the guide QR carries a stay&rsquo;s private link. <a className="font-medium text-primary underline underline-offset-2" href="/admin?view=stays">Create a stay</a> first.
        </p>
      ) : (
        <article className="print-sheet mt-8 overflow-hidden rounded-lg border-2 border-foreground bg-white text-[#0b0d0e] shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] print:mt-0 print:rounded-none print:border-0 print:shadow-none">
          <div className="flex items-end justify-between gap-6 bg-[#0b0d0e] px-8 py-7 text-white sm:px-10">
            <div>
              <p className="sign-label text-[0.7rem] text-signal">Welcome</p>
              <h2 className="mt-2 font-heading text-4xl leading-[0.95] sm:text-5xl">{guest.title}</h2>
            </div>
            {stay ? <p className="hidden text-right font-mono text-xs opacity-70 sm:block">{stay.label}</p> : null}
          </div>

          <div className="grid gap-0 sm:grid-cols-2">
            <SignStep number={1} title="Join the Wi-Fi">
              <QrCode
                value={wifiQrValue(guest.wifi.network, guest.wifi.password)}
                title={`QR code to join the ${guest.wifi.network} Wi-Fi`}
                className="size-44"
              />
              <dl className="mt-5 flex flex-col gap-2">
                <div>
                  <dt className="sign-label text-[0.6rem] text-[#5b6268]">Network</dt>
                  <dd className="font-heading text-2xl leading-tight break-words">{guest.wifi.network}</dd>
                </div>
                <div>
                  <dt className="sign-label text-[0.6rem] text-[#5b6268]">Password</dt>
                  <dd className="font-mono text-lg break-all">{guest.wifi.password || "None"}</dd>
                </div>
              </dl>
            </SignStep>
            <SignStep number={2} title="Open the house guide" divided>
              <QrCode value={guideUrl} title="QR code to open the house guide" className="size-44" />
              <p className="mt-5 font-mono text-sm break-all">{stay ? "Your private link" : shortUrl}</p>
              <p className="mt-2 text-[0.95rem] leading-snug text-[#3d4348]">
                Everything you need to know about the house, right on your phone.
              </p>
            </SignStep>
          </div>

          <p className="border-t-2 border-[#0b0d0e] px-8 py-3 text-center font-mono text-xs tracking-wide sm:px-10">
            Point your phone&rsquo;s camera at a code
          </p>
        </article>
      )}
    </div>
  );
}

function SignStep({
  number,
  title,
  divided = false,
  children,
}: {
  number: number;
  title: string;
  divided?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={divided ? "border-t-2 border-[#0b0d0e] px-8 py-8 sm:border-t-0 sm:border-l-2 sm:px-10" : "px-8 py-8 sm:px-10"}>
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-sm bg-signal font-heading text-xl text-[#0b0d0e]">{number}</span>
        <h3 className="font-heading text-2xl leading-none">{title}</h3>
      </div>
      {children}
    </section>
  );
}
