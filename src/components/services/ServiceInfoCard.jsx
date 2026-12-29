"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  House,
  Loader2,
  MapPin,
  Store,
  User,
} from "lucide-react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { serviceModeLabel } from "@/lib/services";
import {
  createBooking,
  isAuthError,
  toErrorMessage,
  todayIsoDate,
  validateBookingForm,
} from "@/lib/bookings";
import { useAuth } from "@/hooks/useAuth";

const inputBaseClass =
  "h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-navy transition-colors outline-none placeholder:text-ash focus-visible:border-teal focus-visible:ring-2 focus-visible:ring-teal/40";

const EMPTY_FORM = {
  customerPhone: "",
  address: "",
  preferredDate: "",
  problemDescription: "",
};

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

function Field({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-navy">
        {label}
      </Label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-danger"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

function fieldErrorClass(error) {
  return cn(
    inputBaseClass,
    error && "border-danger focus-visible:border-danger focus-visible:ring-danger/20"
  );
}

// Booking panel on the right side of the details page. The "Book This
// Service" button opens the booking form, which POSTs to /api/bookings.
export default function ServiceInfoCard({ service }) {
  const auth = useAuth();
  const [phase, setPhase] = useState("idle");
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);
  const ModeIcon = service.serviceMode === "shop-drop-off" ? Store : House;
  const busy = phase === "submitting";

  function handleChange(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function handleBookClick() {
    setError("");
    if (auth.status === "unauthenticated") {
      setPhase("signin");
      return;
    }
    setPhase("form");
  }

  function handleBack() {
    setError("");
    setFieldErrors({});
    setPhase("idle");
  }

  function handleReset() {
    setError("");
    setFieldErrors({});
    setCreated(null);
    setForm(EMPTY_FORM);
    setPhase("idle");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    const errors = validateBookingForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setError("");
    setPhase("submitting");

    try {
      const booking = await createBooking({
        serviceId: service.id,
        ...form,
      });
      setCreated(booking);
      setPhase("success");
    } catch (requestError) {
      setError(
        isAuthError(requestError)
          ? "Please sign in with a customer account to book this service."
          : toErrorMessage(
              requestError,
              "We could not create your booking. Please try again."
            )
      );
      setPhase("form");
    }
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

      {phase === "success" ? (
        <div
          role="status"
          className="mt-5 rounded-lg border border-teal/30 bg-teal-light px-4 py-3"
        >
          <p className="flex items-center gap-2 text-sm font-semibold text-teal-hover">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            Booking requested
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-teal-hover">
            {created?.preferredDate
              ? `Your request for ${created.preferredDate} was sent to the technician. Track it from My Bookings.`
              : "Your request was sent to the technician. Track it from My Bookings."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/dashboard/customer/bookings"
              className="rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2"
            >
              View My Bookings
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
            >
              Book again
            </button>
          </div>
        </div>
      ) : null}

      {phase === "signin" ? (
        <div className="mt-5 rounded-lg bg-orange/10 px-4 py-3">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-orange">
            <AlertTriangle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            Sign in with a customer account to book this service.
          </p>
          <div className="mt-2.5 flex gap-2">
            <Link
              href="/sign-in"
              className="rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2"
            >
              Sign In
            </Link>
            <button
              type="button"
              onClick={handleBack}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
            >
              Back
            </button>
          </div>
        </div>
      ) : null}

      {phase === "form" || phase === "submitting" ? (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="mt-5 border-t border-line pt-5"
          aria-label="Book this service"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-teal">
            Booking details
          </p>

          <div className="mt-4 flex flex-col gap-4">
            <Field
              id="booking-phone"
              label="Phone number"
              error={fieldErrors.customerPhone}
            >
              <Input
                id="booking-phone"
                name="customerPhone"
                type="tel"
                autoComplete="tel"
                placeholder="+1 (555) 123-4567"
                value={form.customerPhone}
                disabled={busy}
                aria-invalid={fieldErrors.customerPhone ? true : undefined}
                aria-describedby={
                  fieldErrors.customerPhone ? "booking-phone-error" : undefined
                }
                onChange={(event) =>
                  handleChange("customerPhone", event.target.value)
                }
                className={fieldErrorClass(fieldErrors.customerPhone)}
              />
            </Field>

            <Field id="booking-address" label="Service address" error={fieldErrors.address}>
              <Input
                id="booking-address"
                name="address"
                type="text"
                autoComplete="street-address"
                placeholder="House number, street, district"
                value={form.address}
                disabled={busy}
                aria-invalid={fieldErrors.address ? true : undefined}
                aria-describedby={
                  fieldErrors.address ? "booking-address-error" : undefined
                }
                onChange={(event) => handleChange("address", event.target.value)}
                className={fieldErrorClass(fieldErrors.address)}
              />
            </Field>

            <Field
              id="booking-date"
              label="Preferred date"
              error={fieldErrors.preferredDate}
            >
              <Input
                id="booking-date"
                name="preferredDate"
                type="date"
                min={todayIsoDate()}
                value={form.preferredDate}
                disabled={busy}
                aria-invalid={fieldErrors.preferredDate ? true : undefined}
                aria-describedby={
                  fieldErrors.preferredDate ? "booking-date-error" : undefined
                }
                onChange={(event) =>
                  handleChange("preferredDate", event.target.value)
                }
                className={fieldErrorClass(fieldErrors.preferredDate)}
              />
            </Field>

            <Field
              id="booking-problem"
              label="What needs fixing?"
              error={fieldErrors.problemDescription}
            >
              <textarea
                id="booking-problem"
                name="problemDescription"
                rows={3}
                placeholder="Describe the issue so the technician can prepare..."
                value={form.problemDescription}
                disabled={busy}
                aria-invalid={
                  fieldErrors.problemDescription ? true : undefined
                }
                aria-describedby={
                  fieldErrors.problemDescription
                    ? "booking-problem-error"
                    : undefined
                }
                onChange={(event) =>
                  handleChange("problemDescription", event.target.value)
                }
                className={cn(
                  inputBaseClass,
                  "min-h-24 resize-y py-2.5 leading-relaxed",
                  fieldErrors.problemDescription &&
                    "border-danger focus-visible:border-danger focus-visible:ring-danger/20"
                )}
              />
            </Field>
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-danger/10 px-3 py-2 text-xs leading-relaxed text-danger"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            aria-busy={busy || undefined}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-teal px-5 py-3 text-base font-semibold text-white transition duration-200 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-line disabled:text-ash"
          >
            {busy ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                Sending request...
              </>
            ) : (
              <>
                <CalendarClock className="size-5" aria-hidden="true" />
                Confirm Booking
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBack}
            disabled={busy}
            className="mt-2 w-full rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-medium text-navy transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>
        </form>
      ) : null}

      {phase === "idle" ? (
        <button
          type="button"
          onClick={handleBookClick}
          disabled={!service.isAvailable}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-teal px-5 py-3 text-base font-semibold text-white transition duration-200 hover:bg-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-line disabled:text-ash"
        >
          <CalendarClock className="size-5" aria-hidden="true" />
          Book This Service
        </button>
      ) : null}

      {phase === "idle" ? (
        <p className="mt-3 text-center text-xs leading-relaxed text-ash">
          {service.isAvailable
            ? "Pick a preferred date and share a few details — no payment is taken now."
            : "This service is paused right now. Check back soon."}
        </p>
      ) : null}
    </aside>
  );
}
