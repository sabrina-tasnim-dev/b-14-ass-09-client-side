import { CircleCheck, Info } from "lucide-react";
import { serviceModeLabel } from "@/lib/services";

// Builds the "what's included" list from the fields that actually exist on
// the service object. Optional `features` / `details` arrays win when the
// backend later provides them.
function buildIncludesList(service) {
  if (Array.isArray(service.features) && service.features.length > 0) {
    return service.features;
  }

  return [
    `${serviceModeLabel(service.serviceMode)} service`,
    `Estimated time of ${service.estimatedDuration}`,
    `Coverage in ${service.serviceArea}`,
    `Starting price of $${service.basePrice}`,
  ];
}

function buildImportantNotes(service) {
  const notes = [
    service.isAvailable
      ? "This service is currently available for booking."
      : "This service is currently unavailable and cannot be booked.",
    service.serviceMode === "home-visit"
      ? "A technician carries out the work at your address within the service area."
      : "You drop the item off at the central service hub and collect it after the repair.",
    "The listed price is a starting price; the exact cost depends on the work required.",
  ];

  if (Array.isArray(service.details) && service.details.length > 0) {
    return [...service.details, ...notes];
  }

  return notes;
}

// "About This Service": the longer read below the main two-column area.
export default function ServiceDescription({ service }) {
  const includes = buildIncludesList(service);
  const importantNotes = buildImportantNotes(service);

  return (
    <section
      aria-labelledby="about-service-heading"
      className="mt-12 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8"
    >
      <h2
        id="about-service-heading"
        className="font-heading text-xl font-bold text-navy sm:text-2xl"
      >
        About This Service
      </h2>

      <p className="mt-4 leading-relaxed text-ash">
        {service.longDescription ?? service.description}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-navy">
            <CircleCheck className="size-5 text-teal" aria-hidden="true" />
            What this service includes
          </h3>
          <ul className="mt-4 space-y-3">
            {includes.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-ash"
              >
                <span
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-teal"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-navy">
            <Info className="size-5 text-teal" aria-hidden="true" />
            Important information
          </h3>
          <ul className="mt-4 space-y-3">
            {importantNotes.map((note) => (
              <li
                key={note}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-ash"
              >
                <span
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-orange"
                  aria-hidden="true"
                />
                {note}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
