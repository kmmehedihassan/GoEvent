package com.example.eventlybackend.evently.repository;

import com.example.eventlybackend.evently.model.Booking;
import com.example.eventlybackend.evently.model.User;
import com.example.eventlybackend.evently.model.Venue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepo extends JpaRepository<Booking, Long> {

    /**
     * Number of active (not cancelled) bookings of a venue whose date range overlaps [start, end].
     */
    @Query("SELECT COUNT(b) FROM Booking b WHERE b.venue.id = :venueId " +
            "AND (b.status IS NULL OR b.status <> 'cancelled') " +
            "AND b.startDate <= :endDate AND b.endDate >= :startDate")
    long countOverlapping(@Param("venueId") Long venueId,
                          @Param("startDate") LocalDate startDate,
                          @Param("endDate") LocalDate endDate);

    List<Booking> findByUserOrderByStartDateDesc(User user);

    List<Booking> findByVenueOrderByStartDateDesc(Venue venue);

    List<Booking> findByVenue(Venue venue);

    List<Booking> findByUser(User user);

    boolean existsByEvent_Id(int eventId);

    boolean existsByFood_Id(int foodId);
}
