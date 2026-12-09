"use client";

import { useState } from "react";
import { CalendarClock, Clock, House, MapPin, Store, User } from "lucide-react";
import { serviceModeLabel } from "@/lib/services";

function InfoRow({ icon: Icon, label, value }) {
  return (
    <li className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
      <span className="text-sm">
        <span className="text-ash">{label}</span>{" "}
        <span className="font-medium text-navy">{value}</span>
      </span>
    </li>
  );
}

// Booking panel on the right side of the details page. The button is a
// placeholder: it only confirms that booking is not wired up yet.
export default function ServiceInfoCard({ service }) {
  const [note, setNote] = useState("");
  const ModeIcon = service.serviceMode === "shop-drop-off" ? Store : House;

  function handleBookClick() {
    setNote(
      "Online booking is coming soon — this is a preview of the booking panel."
    );
  }

  return (
    <aside className="rounded-2xl border border-line bg-white p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-teal">
        Starting Price
      </p>
      <p className="mt-1 font-heading text-3xl font-bold text-navy">
        From ${service.basePrice}
      </p>

      <div className="mt-5 border-t border-line pt-5">
        <ul className="space-y-3">
          <InfoRow
            icon={Clock}
            label="Estimated time:"
            value={service.estimatedDuration}
          />
          <InfoRow
            icon={ModeIcon}
            label="Service mode:"
            value={serviceModeLabel(service.serviceMode)}
          />
          <InfoRow
            icon={MapPin}
            label="Service area:"
            value={service.serviceArea}
          />
          <InfoRow
            icon={User}
            label="Technician:"
            value={service.technicianName}
          />
        </ul>
      </div>

      <div className="mt-5 border-t border-line pt-5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            service.isAvailable
              ? "bg-teal-light text-teal-hover"
              : "bg-orange/10 text-orange"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              service.isAvailable ? "bg-teal" : "bg-orange"
            }`}
            aria-hidden="true"
          />
          {service.isAvailable ? "Available for booking" : "Currently unavailable"}
        </span>
      </div>

      <button
        type="button"
        onClick={handleBookClick}
        disabled={!service.isAvailable}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-teal px-5 py-3 text-base font-semibold text-white transition duration-200 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-line disabled:text-ash"
      >
        <CalendarClock className="size-5" aria-hidden="true" />
        Book This Service
      </button>

      {note ? (
        <p
          role="status"
          className="mt-3 rounded-lg bg-teal-light px-3 py-2 text-xs leading-relaxed text-teal-hover"
        >
          {note}
        </p>
      ) : (
        <p className="mt-3 text-center text-xs leading-relaxed text-ash">
          {service.isAvailable
            ? "Booking is a UI placeholder for now — no account or payment is required."
            : "This service is paused right now. Check back soon."}
        </p>
      )}
    </aside>
  );
}
