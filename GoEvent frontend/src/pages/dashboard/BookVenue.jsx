import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MdOutlineEventAvailable } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { createBooking, getVenues } from "../../api/services";
import { errorMessage } from "../../api/client";
import { useAsync } from "../../hooks";
import { EmptyState, ErrorState, PageHeader, Spinner } from "../../components/Feedback";
import Modal from "../../components/Modal";
import { dayCount, formatBDT, formatRange, todayISO } from "../../utils/format";

function OptionChips({ options, selected, onToggle, perGuest }) {
  if (!options.length) return <p className="muted small">This venue does not offer any.</p>;
  return (
    <div className="option-chips">
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <label key={o.id} className={`option-chip ${on ? "selected" : ""}`}>
            <input type="checkbox" checked={on} onChange={() => onToggle(o.id)} />
            <span className="option-chip-name">{o.serviceName}</span>
            <span className="option-chip-price">
              {formatBDT(o.serviceCost)}
              {perGuest && <small>/guest</small>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export default function BookVenue() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { data, loading, error, reload } = useAsync(getVenues, []);

  const [place, setPlace] = useState("");
  const [venueId, setVenueId] = useState("");
  const [eventId, setEventId] = useState("");
  const [foodIds, setFoodIds] = useState([]);
  const [serviceIds, setServiceIds] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [guests, setGuests] = useState("");
  const [errors, setErrors] = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const venues = useMemo(() => (data || []).filter((v) => v.events.length > 0), [data]);
  const places = useMemo(() => [...new Set(venues.map((v) => v.place))].sort(), [venues]);
  const placeVenues = venues.filter((v) => v.place === place);
  const venue = venues.find((v) => String(v.id) === String(venueId));
  const event = venue && venue.events.find((e) => String(e.id) === String(eventId));
  const foodOptions = venue ? venue.foods.filter((f) => f.what !== "service") : [];
  const serviceOptions = venue ? venue.foods.filter((f) => f.what === "service") : [];

  // preselect a venue coming from ?venue=ID
  useEffect(() => {
    const pre = params.get("venue");
    if (!pre || !venues.length) return;
    const v = venues.find((x) => String(x.id) === pre);
    if (v) {
      setPlace(v.place);
      setVenueId(String(v.id));
    }
  }, [params, venues]);

  const guestCount = Math.max(0, parseInt(guests, 10) || 0);
  const pick = (ids) => (venue ? venue.foods.filter((f) => ids.includes(f.id)) : []);
  const eventCost = event ? event.eventCost : 0;
  const foodPerGuest = pick(foodIds).reduce((s, f) => s + f.serviceCost, 0);
  const foodCost = foodPerGuest * guestCount;
  const serviceCost = pick(serviceIds).reduce((s, f) => s + f.serviceCost, 0);
  const totalCost = eventCost + foodCost + serviceCost;

  const toggle = (setter) => (id) => setter((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const changePlace = (value) => {
    setPlace(value);
    setVenueId("");
    setEventId("");
    setFoodIds([]);
    setServiceIds([]);
  };
  const changeVenue = (value) => {
    setVenueId(value);
    setEventId("");
    setFoodIds([]);
    setServiceIds([]);
  };

  const validate = () => {
    const e = {};
    if (!place) e.place = "Choose a location";
    if (!venue) e.venue = "Choose a venue";
    if (!event) e.event = "Choose an event";
    if (!startDate) e.startDate = "Choose a start date";
    else if (startDate < todayISO()) e.startDate = "Start date cannot be in the past";
    if (!endDate) e.endDate = "Choose an end date";
    else if (startDate && endDate < startDate) e.endDate = "End date must be after the start date";
    if (guestCount < 1) e.guests = "Enter the number of guests";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const review = (e) => {
    e.preventDefault();
    if (validate()) setReviewOpen(true);
  };

  const confirm = async () => {
    setSubmitting(true);
    try {
      const res = await createBooking({
        userId: user.id,
        place,
        venueId: venue.id,
        eventId: event.id,
        guests: guestCount,
        foodIds,
        serviceIds,
        eventCost,
        foodCost,
        serviceCost,
        totalCost,
        startDate,
        endDate,
        status: "pending",
      });
      if (!res.success) {
        toast.error(res.message);
        setReviewOpen(false);
        return;
      }
      toast.success("Booking placed! The venue will confirm it soon.");
      navigate("/dashboard/history");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading venues…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!venues.length) {
    return (
      <>
        <PageHeader title="Book a venue" />
        <EmptyState icon={<MdOutlineEventAvailable />} title="No venues available yet">
          Please check back later.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Book a venue" subtitle="Build your event package and check the price instantly." />
      <form className="booking-layout" onSubmit={review} noValidate>
        <div className="booking-main">
          <div className="card form-section">
            <h2>1. Venue & event</h2>
            <div className="field-grid">
              <label className="field">
                <span className="field-label">Location</span>
                <select className={`input select ${errors.place ? "invalid" : ""}`} value={place} onChange={(e) => changePlace(e.target.value)}>
                  <option value="">Select location…</option>
                  {places.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
                {errors.place && <span className="field-error">{errors.place}</span>}
              </label>
              <label className="field">
                <span className="field-label">Venue</span>
                <select
                  className={`input select ${errors.venue ? "invalid" : ""}`}
                  value={venueId}
                  onChange={(e) => changeVenue(e.target.value)}
                  disabled={!place}
                >
                  <option value="">{place ? "Select venue…" : "Choose a location first"}</option>
                  {placeVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.venueName}
                    </option>
                  ))}
                </select>
                {errors.venue && <span className="field-error">{errors.venue}</span>}
              </label>
              <label className="field">
                <span className="field-label">Event</span>
                <select
                  className={`input select ${errors.event ? "invalid" : ""}`}
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  disabled={!venue}
                >
                  <option value="">{venue ? "Select event…" : "Choose a venue first"}</option>
                  {venue &&
                    venue.events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.eventName} — {formatBDT(ev.eventCost)}
                      </option>
                    ))}
                </select>
                {errors.event && <span className="field-error">{errors.event}</span>}
              </label>
            </div>
          </div>

          <div className="card form-section">
            <h2>2. Date & guests</h2>
            <div className="field-grid">
              <label className="field">
                <span className="field-label">Start date</span>
                <input
                  type="date"
                  className={`input ${errors.startDate ? "invalid" : ""}`}
                  min={todayISO()}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (!endDate || endDate < e.target.value) setEndDate(e.target.value);
                  }}
                />
                {errors.startDate && <span className="field-error">{errors.startDate}</span>}
              </label>
              <label className="field">
                <span className="field-label">End date</span>
                <input
                  type="date"
                  className={`input ${errors.endDate ? "invalid" : ""}`}
                  min={startDate || todayISO()}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
                {errors.endDate && <span className="field-error">{errors.endDate}</span>}
              </label>
              <label className="field">
                <span className="field-label">Number of guests</span>
                <input
                  type="number"
                  min="1"
                  className={`input ${errors.guests ? "invalid" : ""}`}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  placeholder="e.g. 150"
                />
                {errors.guests && <span className="field-error">{errors.guests}</span>}
              </label>
            </div>
          </div>

          <div className="card form-section">
            <h2>3. Foods</h2>
            {venue ? (
              <OptionChips options={foodOptions} selected={foodIds} onToggle={toggle(setFoodIds)} perGuest />
            ) : (
              <p className="muted small">Choose a venue to see its menu.</p>
            )}
          </div>

          <div className="card form-section">
            <h2>4. Services</h2>
            {venue ? (
              <OptionChips options={serviceOptions} selected={serviceIds} onToggle={toggle(setServiceIds)} />
            ) : (
              <p className="muted small">Choose a venue to see its services.</p>
            )}
          </div>
        </div>

        <aside className="booking-summary card">
          <h2>Summary</h2>
          <dl className="summary-list">
            <div>
              <dt>Event</dt>
              <dd>{formatBDT(eventCost)}</dd>
            </div>
            <div>
              <dt>
                Foods
                {foodPerGuest > 0 && (
                  <small>
                    {" "}
                    ({formatBDT(foodPerGuest)} × {guestCount || 0})
                  </small>
                )}
              </dt>
              <dd>{formatBDT(foodCost)}</dd>
            </div>
            <div>
              <dt>Services</dt>
              <dd>{formatBDT(serviceCost)}</dd>
            </div>
            <div className="summary-total">
              <dt>Total</dt>
              <dd>{formatBDT(totalCost)}</dd>
            </div>
          </dl>
          {startDate && endDate && endDate >= startDate && (
            <p className="muted small">
              {formatRange(startDate, endDate)} · {dayCount(startDate, endDate)} day(s)
            </p>
          )}
          <button className="btn btn-primary btn-block btn-lg">Review booking</button>
        </aside>
      </form>

      <Modal
        open={reviewOpen}
        onOpenChange={(o) => !submitting && setReviewOpen(o)}
        title="Confirm your booking"
        description="Please check the details before confirming."
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setReviewOpen(false)} disabled={submitting}>
              Edit
            </button>
            <button className="btn btn-primary" onClick={confirm} disabled={submitting}>
              {submitting ? "Booking…" : "Confirm booking"}
            </button>
          </>
        }
      >
        {venue && event && (
          <dl className="detail-list">
            <div>
              <dt>Venue</dt>
              <dd>
                {venue.venueName}, {venue.place}
              </dd>
            </div>
            <div>
              <dt>Event</dt>
              <dd>{event.eventName}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{formatRange(startDate, endDate)}</dd>
            </div>
            <div>
              <dt>Guests</dt>
              <dd>{guestCount}</dd>
            </div>
            <div>
              <dt>Foods</dt>
              <dd>{pick(foodIds).map((f) => f.serviceName).join(", ") || "—"}</dd>
            </div>
            <div>
              <dt>Services</dt>
              <dd>{pick(serviceIds).map((f) => f.serviceName).join(", ") || "—"}</dd>
            </div>
            <div className="detail-total">
              <dt>Total</dt>
              <dd>{formatBDT(totalCost)}</dd>
            </div>
          </dl>
        )}
      </Modal>
    </>
  );
}
