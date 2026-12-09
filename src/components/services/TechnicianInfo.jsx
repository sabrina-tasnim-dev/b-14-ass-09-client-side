import Image from "next/image";
import { Mail, User, Wrench } from "lucide-react";

// Small technician panel. Only fields that exist on the mock service object
// are shown (name, optional photo, optional email) — no ratings or badges.
function getInitials(name) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function TechnicianInfo({ service }) {
  const hasPhoto = Boolean(service.technicianImage);

  return (
    <section
      aria-labelledby="technician-heading"
      className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8"
    >
      <h2
        id="technician-heading"
        className="font-heading text-xl font-bold text-navy sm:text-2xl"
      >
        Technician Information
      </h2>

      <div className="mt-6 flex flex-wrap items-center gap-5">
        {hasPhoto ? (
          <Image
            src={service.technicianImage}
            alt={service.technicianName}
            width={64}
            height={64}
            className="size-16 rounded-full object-cover"
          />
        ) : (
          <span
            className="flex size-16 items-center justify-center rounded-full bg-teal-light font-heading text-lg font-semibold text-teal-hover"
            aria-hidden="true"
          >
            {getInitials(service.technicianName)}
          </span>
        )}

        <div>
          <p className="flex items-center gap-2 font-heading text-lg font-semibold text-navy">
            {service.technicianName}
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-ash">
            <Wrench className="size-4 text-teal" aria-hidden="true" />
            Assigned to this FixMate service
          </p>
          {service.technicianEmail && (
            <p className="mt-1 flex items-center gap-2 text-sm text-ash">
              <Mail className="size-4 text-teal" aria-hidden="true" />
              {service.technicianEmail}
            </p>
          )}
        </div>
      </div>

      <p className="mt-6 flex items-start gap-2 border-t border-line pt-5 text-sm leading-relaxed text-ash">
        <User className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden="true" />
        <span>
          <span className="font-medium text-navy">Service provider:</span>{" "}
          FixMate — this service is delivered by a FixMate technician.
        </span>
      </p>
    </section>
  );
}
