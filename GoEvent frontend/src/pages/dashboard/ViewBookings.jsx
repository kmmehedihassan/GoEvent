import React from "react";
import { useAuth } from "../../context/AuthContext";
import { getBookingsForVenues, getVenues } from "../../api/services";
import { useAsync } from "../../hooks";
import { ErrorState, PageHeader, Spinner } from "../../components/Feedback";
import BookingList from "../../components/BookingList";

export default function ViewBookings() {
  const { user, isAdmin } = useAuth();
  const { data, loading, error, reload } = useAsync(async () => {
    const venues = await getVenues();
    const mine = isAdmin ? venues : venues.filter((v) => v.userId === user.id);
    return getBookingsForVenues(mine);
  }, [user.id, isAdmin]);

  return (
    <>
      <PageHeader
        title="Bookings"
        subtitle={isAdmin ? "Bookings across all venues." : "Bookings for your venues. Click one to confirm or cancel it."}
      />
      {loading && <Spinner label="Loading bookings…" />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <BookingList
          bookings={data}
          onChanged={reload}
          showCustomer
          emptyText={isAdmin ? "There are no bookings yet." : "Nobody has booked your venues yet."}
        />
      )}
    </>
  );
}
