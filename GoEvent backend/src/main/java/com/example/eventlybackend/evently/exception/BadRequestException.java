package com.example.eventlybackend.evently.exception;

/**
 * Thrown when a request is invalid (missing fields, bad dates, date conflict ...).
 */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }
}
