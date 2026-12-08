package com.example.eventlybackend.evently.payloads;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Credentials sent by the register and login forms.
 */
@Getter
@Setter
@NoArgsConstructor
public class LoginDto {
    private int id;
    private String name;
    private String email;
    private String password;
    private String role;
}
