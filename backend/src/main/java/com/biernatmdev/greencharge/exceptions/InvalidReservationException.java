package com.biernatmdev.greencharge.exceptions;

public class InvalidReservationException extends RuntimeException{
    public InvalidReservationException(String message) {
        super(message);
    }
}
