package com.example.eventlybackend.evently.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * A registered account. {@code role} is one of "user", "organizer" or "admin".
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(name = "user_name", nullable = false, unique = true)
    private String name;

    private String email;

    @JsonIgnore
    private String password;

    private String role;

    @JsonIgnore
    @OneToMany(mappedBy = "user")
    private List<Venue> venues = new ArrayList<>();
}
