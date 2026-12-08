package com.example.eventlybackend.evently.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * A venue owned by an organizer, with the events it hosts and the foods/services it offers.
 */
@Entity
@Table(name = "venues")
@Getter
@Setter
@NoArgsConstructor
public class Venue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String venueName;

    private String place;

    private String contact;

    @JsonManagedReference
    @OneToMany(mappedBy = "venue", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<Event> events = new ArrayList<>();

    @JsonManagedReference
    @OneToMany(mappedBy = "venue", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<FoodorService> foods = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "venue")
    private List<Booking> bookings = new ArrayList<>();

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public Venue(String name, String place, String contact) {
        this.venueName = name;
        this.place = place;
        this.contact = contact;
    }
}
