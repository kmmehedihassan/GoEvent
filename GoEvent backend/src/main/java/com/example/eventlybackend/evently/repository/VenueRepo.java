package com.example.eventlybackend.evently.repository;

import com.example.eventlybackend.evently.model.User;
import com.example.eventlybackend.evently.model.Venue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface VenueRepo extends JpaRepository<Venue, Long> {

    List<Venue> findByPlaceIgnoreCaseOrderByVenueNameAsc(String place);

    List<Venue> findByUser(User user);

    List<Venue> findAllByOrderByIdAsc();

    @Query("SELECT DISTINCT v.place FROM Venue v ORDER BY v.place")
    List<String> findDistinctPlaces();
}
