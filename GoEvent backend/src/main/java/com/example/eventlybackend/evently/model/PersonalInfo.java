package com.example.eventlybackend.evently.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Profile details (and optional profile picture) of a user.
 */
@Entity
@Table(name = "personal_info")
@Getter
@Setter
@NoArgsConstructor
public class PersonalInfo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private String firstname;
    private String lastname;
    private String email;
    private String gender;
    private String phone;
    private String address;

    @Basic(fetch = FetchType.LAZY)
    @Column(length = 10_000_000)
    private byte[] picture;

    private String pictureType;
}
