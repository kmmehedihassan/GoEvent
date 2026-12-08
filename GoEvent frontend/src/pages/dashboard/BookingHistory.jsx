import React from "react";
import { Link } from "react-router-dom";
import { MdAdd } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { getUserBookings } from "../../api/services";
import { useAsync } from "../../hooks";
import { ErrorState, PageHeader, Spinner } from "../../components/Feedback";
import BookingList from "../../components/BookingList";

export default function BookingHistory() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => getUserBookings(user.id), [user.id]);

  return (
    <>
      <PageHeader
        title="Booking history"
        subtitle="All the events you have booked. Click a booking to see details."
        actions={
          <Link to="/dashboard/book" className="btn btn-primary">
            <MdAdd /> New booking
          </Link>
        }
      />
      {loading && <Spinner label="Loading bookings…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && <BookingList bookings={data} onChanged={reload} emptyText="You have not booked any event yet." />}
    </>
  );
}
