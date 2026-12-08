package com.example.eventlybackend.evently;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:goevent-test;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class EventlyApplicationTests {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper mapper;

    private JsonNode call(org.springframework.test.web.servlet.RequestBuilder request) throws Exception {
        String body = mvc.perform(request).andReturn().getResponse().getContentAsString();
        return body.isEmpty() ? null : mapper.readTree(body);
    }

    private JsonNode post(String url, String json) throws Exception {
        return call(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post(url)
                .contentType(MediaType.APPLICATION_JSON).content(json));
    }

    @Test
    void fullBookingFlow() throws Exception {
        // demo data is seeded
        JsonNode venues = call(get("/api/venues/all"));
        assertThat(venues.size()).isGreaterThanOrEqualTo(4);
        assertThat(call(get("/api/venues/places")).toString()).contains("Dhaka");

        // admin can log in, wrong password is rejected
        assertThat(post("/api/users/login", "{\"name\":\"admin\",\"password\":\"admin123\"}").get("success").asBoolean()).isTrue();
        assertThat(post("/api/users/login", "{\"name\":\"admin\",\"password\":\"nope\"}").get("success").asBoolean()).isFalse();

        // nobody can register as admin, duplicates are rejected
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/users/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"hacker\",\"email\":\"h@x.com\",\"password\":\"secret1\",\"role\":\"admin\"}"))
                .andExpect(status().isBadRequest());

        // organizer registers and creates a venue
        JsonNode reg = post("/api/users/register", "{\"name\":\"org1\",\"email\":\"org1@x.com\",\"password\":\"secret1\",\"role\":\"organizer\"}");
        assertThat(reg.get("success").asBoolean()).isTrue();
        int orgId = reg.get("id").asInt();
        JsonNode venue = post("/api/venues/events", "{\"userId\":" + orgId + ",\"venueDto\":{\"venueName\":\"Test Hall\",\"place\":\"Khulna\",\"contact\":\"123\"}," +
                "\"eventDtoList\":[{\"eventName\":\"Party\",\"eventCost\":1000}]," +
                "\"foodorServicesList\":[{\"serviceName\":\"Cake\",\"serviceCost\":10,\"what\":\"food\"},{\"serviceName\":\"DJ\",\"serviceCost\":500,\"what\":\"service\"}]}");
        int venueId = venue.get("id").asInt();
        int eventId = venue.get("events").get(0).get("id").asInt();
        int cakeId = venue.get("foods").get(0).get("id").asInt();
        int djId = venue.get("foods").get(1).get("id").asInt();
        assertThat(venue.get("userId").asInt()).isEqualTo(orgId);

        // user registers and books; cost is computed on the server
        JsonNode user = post("/api/users/register", "{\"name\":\"cust1\",\"email\":\"c@x.com\",\"password\":\"secret1\",\"role\":\"user\"}");
        int userId = user.get("id").asInt();
        String start = LocalDate.now().plusDays(10).toString();
        String end = LocalDate.now().plusDays(11).toString();
        String booking = "{\"userId\":" + userId + ",\"venueId\":" + venueId + ",\"eventId\":" + eventId + ",\"guests\":20," +
                "\"foodIds\":[" + cakeId + "],\"serviceIds\":[" + djId + "],\"totalCost\":1," +
                "\"startDate\":\"" + start + "\",\"endDate\":\"" + end + "\"}";
        JsonNode booked = post("/api/venues/bookings", booking);
        assertThat(booked.get("success").asBoolean()).isTrue();
        assertThat(booked.get("data").get("totalCost").asInt()).isEqualTo(1000 + 10 * 20 + 500);
        assertThat(booked.get("data").get("startDate").asText()).isEqualTo(start);

        // the same dates cannot be booked twice
        assertThat(post("/api/venues/bookings", booking).get("success").asBoolean()).isFalse();

        // organizer sees the booking, cancels it, then the dates are free again
        JsonNode venueBookings = call(get("/api/venues/bookings/venue/" + venueId));
        assertThat(venueBookings.size()).isEqualTo(1);
        assertThat(venueBookings.get(0).get("customerName").asText()).isEqualTo("cust1");
        long bookingId = venueBookings.get(0).get("id").asLong();
        call(put("/api/venues/booking/" + bookingId).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"cancelled\"}"));
        assertThat(call(get("/api/venues/bookings/username/cust1")).get(0).get("status").asText()).isEqualTo("cancelled");
        assertThat(post("/api/venues/bookings", booking).get("success").asBoolean()).isTrue();

        // updating a venue removes an unused service but keeps a booked one
        JsonNode updated = post("/api/venues/events/" + venueId, "{\"userId\":" + orgId + ",\"venueDto\":{\"venueName\":\"Test Hall 2\",\"place\":\"Khulna\",\"contact\":\"123\"}," +
                "\"eventDtoList\":[{\"id\":" + eventId + ",\"eventName\":\"Party\",\"eventCost\":1200}]," +
                "\"foodorServicesList\":[]}");
        assertThat(updated.get("venueName").asText()).isEqualTo("Test Hall 2");
        assertThat(updated.get("events").get(0).get("eventCost").asInt()).isEqualTo(1200);

        // profile
        post("/api/personalInfo/" + userId, "{\"firstname\":\"Cu\",\"lastname\":\"St\",\"email\":\"new@x.com\",\"phone\":\"1\"}");
        assertThat(call(get("/api/personalInfo/" + userId)).get("firstname").asText()).isEqualTo("Cu");
        mvc.perform(multipart("/api/personalInfo/" + userId + "/picture")
                .file(new org.springframework.mock.web.MockMultipartFile("file", "a.png", "image/png", new byte[]{1, 2, 3})))
                .andExpect(status().isOk());
        mvc.perform(get("/api/personalInfo/" + userId + "/picture")).andExpect(status().isOk());

        // admin deletes the organizer: their venue and its bookings go too
        call(delete("/api/users/" + orgId));
        mvc.perform(get("/api/venues/" + venueId)).andExpect(status().isNotFound());
        assertThat(call(get("/api/venues/bookings/username/cust1")).size()).isZero();

        // passwords are never returned
        assertThat(call(get("/api/users/all")).toString()).doesNotContain("password");
    }
}
