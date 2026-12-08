package com.example.eventlybackend.evently.services;

import com.example.eventlybackend.evently.model.Booking;
import com.example.eventlybackend.evently.payloads.BookingRequest;
import com.example.eventlybackend.evently.payloads.VenueDto;
import com.example.eventlybackend.evently.payloads.VenueRequest;

import java.util.List;

/**
 * Venue and booking operations.
 */
public interface VenueService {

    VenueDto createVenue(VenueRequest venueRequest);

    VenueDto updateVenue(VenueRequest venueRequest, long vid);

    VenueDto getVenueById(long vid);

    List<VenueDto> getAllVenues();

    /** Venues located in the given place. */
    List<VenueDto> getVenuesByPlace(String place);

    List<String> getAllPlaces();

    void deleteVenue(long vid);

    List<VenueDto> getVenuesByUsername(String username);

    /** @return true when the venue is free for the requested date range. */
    boolean isVenueAvailable(BookingRequest bookingRequest);

    Booking createBooking(BookingRequest bookingRequest);

    Booking updateBookingStatus(String status, long bookingId);

    List<Booking> getBookingsByUser(int uid);

    List<Booking> getBookingsByUserName(String username);

    List<Booking> getBookingsByVenueId(long vid);

    Booking getBookingById(long bid);

    void deleteBookingById(long bid);
}
