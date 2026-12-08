package com.example.eventlybackend.evently.payloads;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * Payload to create/update a venue together with its events and foods/services.
 */
@Getter
@Setter
@NoArgsConstructor
public class VenueRequest {
    private int userId;
    private VenueDtoSave venueDto;
    private List<EventDto> eventDtoList = new ArrayList<>();
    private List<FoodorServiceDto> foodorServicesList = new ArrayList<>();
}
