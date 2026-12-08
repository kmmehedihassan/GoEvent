package com.example.eventlybackend.evently.payloads;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Generic response envelope: a message, a success flag, an optional id and optional payload.
 */
@Getter
@Setter
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse {

    private String message;
    private boolean success;
    private Integer id;
    private Object data;

    public ApiResponse(String message, boolean success) {
        this.message = message;
        this.success = success;
    }

    public ApiResponse(String message, boolean success, int id) {
        this(message, success);
        this.id = id;
    }

    public ApiResponse(String message, boolean success, int id, Object data) {
        this(message, success, id);
        this.data = data;
    }
}
