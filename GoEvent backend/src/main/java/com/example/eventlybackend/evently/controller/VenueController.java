package com.example.eventlybackend.evently.controller;

import com.example.eventlybackend.evently.model.Booking;
import com.example.eventlybackend.evently.payloads.ApiResponse;
import com.example.eventlybackend.evently.payloads.BookingRequest;
import com.example.eventlybackend.evently.payloads.VenueDto;
import com.example.eventlybackend.evently.payloads.VenueRequest;
import com.example.eventlybackend.evently.services.VenueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Venues (with their events and foods/services) and bookings.
 */
@RestController
@RequestMapping("/api/venues")
public class VenueController {

    @Autowired
    private VenueService venueService;

    // ------------------------------------------------------------------ venues

    @PostMapping("/events")
    public VenueDto createVenue(@RequestBody VenueRequest request) {
        return this.venueService.createVenue(request);
    }

    @PostMapping("/events/{vid}")
    public VenueDto updateVenue(@PathVariable("vid") long vid, @RequestBody VenueRequest request) {
        return this.venueService.updateVenue(request, vid);
    }

    @GetMapping("/{vid}")
    public VenueDto getVenueById(@PathVariable("vid") long vid) {
        return this.venueService.getVenueById(vid);
    }

    @GetMapping("/all")
    public List<VenueDto> getAllVenues() {
        return this.venueService.getAllVenues();
    }

    /** Venues located in a place. */
    @GetMapping("/all/{place}")
    public List<VenueDto> getVenuesByPlace(@PathVariable("place") String place) {
        return this.venueService.getVenuesByPlace(place);
    }

    @GetMapping("/username/{userName}")
    public ResponseEntity<List<VenueDto>> getVenueByUserName(@PathVariable String userName) {
        return ResponseEntity.ok(this.venueService.getVenuesByUsername(userName));
    }

    @DeleteMapping("/del/{vid}")
    public ResponseEntity<ApiResponse> deleteVenue(@PathVariable("vid") long vid) {
        this.venueService.deleteVenue(vid);
        return ResponseEntity.ok(new ApiResponse("Venue deleted", true, (int) vid));
    }

    @GetMapping("/places")
    public ResponseEntity<List<String>> getAllPlaces() {
        return ResponseEntity.ok(this.venueService.getAllPlaces());
    }

    // ---------------------------------------------------------------- bookings

    @PostMapping("/bookings")
    public ResponseEntity<ApiResponse> saveBooking(@RequestBody BookingRequest bookingRequest) {
        if (!this.venueService.isVenueAvailable(bookingRequest)) {
            return ResponseEntity.ok(new ApiResponse(
                    "This venue is already booked for some of the selected dates. Please pick other dates.", false));
        }
        Booking booking = this.venueService.createBooking(bookingRequest);
        return ResponseEntity.ok(new ApiResponse("Booking placed successfully", true, booking.getId().intValue(), booking));
    }

    @GetMapping("/bookings/user/{uid}")
    public List<Booking> getUserBookings(@PathVariable("uid") int uid) {
        return this.venueService.getBookingsByUser(uid);
    }

    @GetMapping("/bookings/{bid}")
    public Booking getBookingById(@PathVariable("bid") long bid) {
        return this.venueService.getBookingById(bid);
    }

    @DeleteMapping("/bookings/{bid}")
    public ResponseEntity<ApiResponse> deleteBookingById(@PathVariable("bid") long bid) {
        this.venueService.deleteBookingById(bid);
        return ResponseEntity.ok(new ApiResponse("Booking deleted", true));
    }

    @GetMapping("/bookings/username/{userName}")
    public ResponseEntity<List<Booking>> getBookingsByUserName(@PathVariable String userName) {
        return ResponseEntity.ok(this.venueService.getBookingsByUserName(userName));
    }

    @GetMapping("/bookings/venue/{vid}")
    public ResponseEntity<List<Booking>> getVenueBookings(@PathVariable long vid) {
        return ResponseEntity.ok(this.venueService.getBookingsByVenueId(vid));
    }

    /** Changes the status of a booking ("pending", "completed" or "cancelled"). */
    @PutMapping("/booking/{bid}")
    public ResponseEntity<Booking> updateBookingStatus(@PathVariable("bid") long bid, @RequestBody BookingRequest bookingRequest) {
        return ResponseEntity.ok(this.venueService.updateBookingStatus(bookingRequest.getStatus(), bid));
    }
}
