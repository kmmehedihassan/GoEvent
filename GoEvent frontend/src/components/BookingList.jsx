import React, { useState } from "react";
import { MdOutlineEventNote } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { setBookingStatus } from "../api/services";
import { errorMessage } from "../api/client";
import { formatBDT, formatDate, formatRange } from "../utils/format";
import { EmptyState, StatusBadge } from "./Feedback";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";

const FILTERS = ["all", "pending", "completed", "cancelled"];

function BookingDetails({ booking, onClose, onChanged }) {
  const { isCustomer } = useAuth();
  const toast = useToast();
  const [confirm, setConfirm] = useState(null); // "completed" | "cancelled"

  if (!booking) return null;
  const foods = (booking.food || []).filter((f) => f.what !== "service");
  const services = (booking.food || []).filter((f) => f.what === "service");
  const pending = (booking.status || "pending") === "pending";

  const update = async () => {
    try {
      await setBookingStatus(booking.id, confirm);
      toast.success(confirm === "completed" ? "Booking marked as completed." : "Booking cancelled.");
      onChanged();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <Modal
        open={!!booking}
        onOpenChange={(o) => !o && onClose()}
        title="Booking details"
        description={`Booking #${booking.id}${booking.createdAt ? ` · placed ${formatDate(booking.createdAt)}` : ""}`}
        footer={
          pending ? (
            <>
              <button className="btn btn-danger-ghost" onClick={() => setConfirm("cancelled")}>
                Cancel booking
              </button>
              {!isCustomer && (
                <button className="btn btn-primary" onClick={() => setConfirm("completed")}>
                  Mark as completed
                </button>
              )}
            </>
          ) : (
            <button className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
          )
        }
      >
        <dl className="detail-list">
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={booking.status} />
            </dd>
          </div>
          {!isCustomer && booking.customerName && (
            <div>
              <dt>Customer</dt>
              <dd>{booking.customerName}</dd>
            </div>
          )}
          <div>
            <dt>Venue</dt>
            <dd>
              {booking.venue.venueName}
              {booking.venue.place ? `, ${booking.venue.place}` : ""}
            </dd>
          </div>
          <div>
            <dt>Event</dt>
            <dd>{booking.event ? booking.event.eventName : "—"}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{formatRange(booking.startDate, booking.endDate)}</dd>
          </div>
          <div>
            <dt>Guests</dt>
            <dd>{booking.guests}</dd>
          </div>
          <div>
            <dt>Foods</dt>
            <dd>{foods.map((f) => f.serviceName).join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>Services</dt>
            <dd>{services.map((f) => f.serviceName).join(", ") || "—"}</dd>
          </div>
          <div>
            <dt>Event price</dt>
            <dd>{formatBDT(booking.eventCost)}</dd>
          </div>
          <div>
            <dt>Food price</dt>
            <dd>{formatBDT(booking.foodCost)}</dd>
          </div>
          <div>
            <dt>Service price</dt>
            <dd>{formatBDT(booking.serviceCost)}</dd>
          </div>
          <div className="detail-total">
            <dt>Total</dt>
            <dd>{formatBDT(booking.totalCost)}</dd>
          </div>
        </dl>
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm === "completed" ? "Mark booking as completed?" : "Cancel this booking?"}
        message={
          confirm === "completed"
            ? "The customer will see this booking as completed."
            : "The dates will become available for other customers. This cannot be undone."
        }
        confirmLabel={confirm === "completed" ? "Mark completed" : "Cancel booking"}
        cancelLabel="Back"
        danger={confirm === "cancelled"}
        onConfirm={update}
      />
    </>
  );
}

/** Filterable list of bookings with a details dialog. */
export default function BookingList({ bookings, onChanged, showCustomer, emptyText }) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const counts = FILTERS.reduce((acc, f) => {
    acc[f] = f === "all" ? bookings.length : bookings.filter((b) => (b.status || "pending") === f).length;
    return acc;
  }, {});
  const visible = filter === "all" ? bookings : bookings.filter((b) => (b.status || "pending") === filter);

  return (
    <>
      <div className="filter-tabs" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            className={`filter-tab ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f} <span className="count">{counts[f]}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={<MdOutlineEventNote />} title="No bookings here">
          {filter === "all" ? emptyText : `You have no ${filter} bookings.`}
        </EmptyState>
      ) : (
        <div className="table-card card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Event</th>
                <th>Venue</th>
                {showCustomer && <th>Customer</th>}
                <th className="num">Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => setSelected(b)}
                  onKeyDown={(e) => e.key === "Enter" && setSelected(b)}
                  tabIndex={0}
                  className="clickable"
                >
                  <td data-label="Date">{formatRange(b.startDate, b.endDate)}</td>
                  <td data-label="Event">{b.event ? b.event.eventName : "—"}</td>
                  <td data-label="Venue">{b.venue.venueName}</td>
                  {showCustomer && <td data-label="Customer">{b.customerName || "—"}</td>}
                  <td data-label="Total" className="num">
                    {formatBDT(b.totalCost)}
                  </td>
                  <td data-label="Status">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <BookingDetails booking={selected} onClose={() => setSelected(null)} onChanged={onChanged} />
    </>
  );
}
