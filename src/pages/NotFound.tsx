import { ArrowLeft, BarChart3, Bike, Compass, Mail, MapPinOff } from "lucide-react";
import type { ReactNode } from "react";
import { buttonClass, Card, IconCircle } from "../components/ui";
import { CONTACT, mailHref } from "../data/contact";
import { hrefFor } from "../lib/router";

export function NotFound() {
  const path = window.location.hash.replace(/^#/, "") || window.location.pathname;
  return (
    <section className="px-5 py-16 md:py-24">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-tertiary-container text-on-tertiary-container">
          <MapPinOff size={30} aria-hidden="true" />
        </div>
        <div className="num text-[13px] font-bold tracking-wide text-primary uppercase">
          Error 404
        </div>
        <h1 className="type-display-md mt-2 text-ink">This route doesn’t exist.</h1>
        <p className="type-body-lg mt-4 text-ink-2">
          We couldn’t find{" "}
          <span className="font-mono text-[14px] break-all rounded-lg bg-surface-container px-2 py-0.5 text-ink">
            {path}
          </span>
          . It may have moved, or the address may be mistyped.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={hrefFor("home")} className={buttonClass("primary", "lg")}>
            <ArrowLeft size={18} aria-hidden="true" /> Back to home
          </a>
          <a href={hrefFor("plan")} className={buttonClass("tonal", "lg")}>
            Open trip planner
          </a>
        </div>
      </div>

      <div className="mx-auto mt-14 grid max-w-3xl gap-3.5 sm:grid-cols-3">
        <Tile
          href={hrefFor("plan")}
          icon={<Compass size={19} />}
          tone="primary"
          title="Trip planner"
          text="Real roads and chargers"
        />
        <Tile
          href={hrefFor("vehicles")}
          icon={<Bike size={19} />}
          tone="secondary"
          title="Vehicles"
          text="Specs vs real range"
        />
        <Tile
          href={hrefFor("analytics")}
          icon={<BarChart3 size={19} />}
          tone="tertiary"
          title="Analytics"
          text="Personal range model"
        />
      </div>

      <p className="mt-10 text-center text-[13.5px] text-muted">
        Think this is a broken link?{" "}
        <a
          href={mailHref(CONTACT.email, "Broken link on ChargeWise")}
          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
        >
          <Mail size={14} aria-hidden="true" /> Report it to us
        </a>
      </p>
    </section>
  );
}

function Tile({
  href,
  icon,
  tone,
  title,
  text,
}: {
  href: string;
  icon: ReactNode;
  tone: "primary" | "secondary" | "tertiary";
  title: string;
  text: string;
}) {
  return (
    <a href={href} className="block">
      <Card className="motion-card flex items-center gap-3.5 p-4 hover:border-primary/40 hover:shadow-elev-2">
        <IconCircle tone={tone} shape="rounded" size={42}>
          {icon}
        </IconCircle>
        <span className="min-w-0">
          <span className="font-display block text-[15px] font-bold text-ink">{title}</span>
          <span className="block text-[12.5px] text-ink-2">{text}</span>
        </span>
      </Card>
    </a>
  );
}
