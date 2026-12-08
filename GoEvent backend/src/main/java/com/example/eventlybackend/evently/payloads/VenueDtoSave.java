package com.example.eventlybackend.evently.payloads;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Venue fields sent when creating or updating a venue.
 */
@Getter
@Setter
@NoArgsConstructor
public class VenueDtoSave {
    private int id;
    private String venueName;
    private String place;
    private String contact;
}
