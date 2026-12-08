import React from "react";
import { Link } from "react-router-dom";
import { MdOutlineNotifications, MdOutlineEventAvailable, MdOutlineCancel, MdOutlineHourglassEmpty, MdOutlineAlarm } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { getBookingsForVenues, getUserBookings, getVenues } from "../../api/services";
import { useAsync } from "../../hooks";
import { EmptyState, ErrorState, PageHeader, Spinner } from "../../components/Feedback";
import { dayCount, formatDate, todayISO, toISO } from "../../utils/format";

function buildForCustomer(bookings) {
  const today = todayISO();
  const list = [];
  bookings.forEach((b) => {
    const what = `${b.event ? b.event.eventName : "Event"} at ${b.venue.venueName}`;
    const start = toISO(b.startDate);
    if (b.status === "completed") {
      list.push({ id: `c${b.id}`, type: "success", icon: <MdOutlineEventAvailable />, text: `Your booking for ${what} is completed.`, date: start });
    } else if (b.status === "cancelled") {
      list.push({ id: `x${b.id}`, type: "danger", icon: <MdOutlineCancel />, text: `Your booking for ${what} was cancelled.`, date: start });
    } else if (start >= today && dayCount(today, start) <= 8) {
      list.push({ id: `r${b.id}`, type: "info", icon: <MdOutlineAlarm />, text: `Reminder: ${what} starts on ${formatDate(start)}.`, date: start });
    } else if (start >= today) {
      list.push({ id: `p${b.id}`, type: "warning", icon: <MdOutlineHourglassEmpty />, text: `Your booking for ${what} on ${formatDate(start)} is waiting for confirmation.`, date: start });
    }
  });
  return list;
}

function buildForOrganizer(bookings) {
  const today = todayISO();
  return bookings
    .filter((b) => (b.status || "pending") === "pending")
    .map((b) => {
      const start = toISO(b.startDate);
      const upcoming = start >= today;
      return {
        id: `o${b.id}`,
        type: upcoming ? "warning" : "info",
        icon: upcoming ? <MdOutlineHourglassEmpty /> : <MdOutlineAlarm />,
        text: upcoming
          ? `${b.customerName || "A customer"} requested ${b.event ? b.event.eventName : "an event"} at ${b.venue.venueName} on ${formatDate(start)}.`
          : `The booking at ${b.venue.venueName} on ${formatDate(start)} has passed. Mark it as completed or cancelled.`,
        date: start,
      };
    });
}

export default function Notifications() {
  const { user, isCustomer, isAdmin } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => {
    if (isCustomer) return buildForCustomer(await getUserBookings(user.id));
    const venues = await getVenues();
    const mine = isAdmin ? venues : venues.filter((v) => v.userId === user.id);
    return buildForOrganizer(await getBookingsForVenues(mine));
  }, [user.id, isCustomer, isAdmin]);

  return (
    <>
      <PageHeader title="Notifications" subtitle="Updates about your bookings." />
      {loading && <Spinner label="Loading notifications…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.length === 0 && (
        <EmptyState icon={<MdOutlineNotifications />} title="You're all caught up">
          No new notifications to show.
        </EmptyState>
      )}
      {data && data.length > 0 && (
        <ul className="notification-list">
          {data.map((n) => (
            <li key={n.id} className={`notification card notification-${n.type}`}>
              <span className="notification-icon">{n.icon}</span>
              <span className="notification-text">{n.text}</span>
            </li>
          ))}
        </ul>
      )}
      {data && data.length > 0 && (
        <p className="muted small top-gap">
          Manage them in{" "}
          <Link className="link" to={isCustomer ? "/dashboard/history" : "/dashboard/bookings"}>
            {isCustomer ? "Booking history" : "View bookings"}
          </Link>
          .
        </p>
      )}
    </>
  );
}
