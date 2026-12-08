package com.biernatmdev.greencharge.exceptions;

public class InvalidReservationStatusChangeException extends RuntimeException{
    public InvalidReservationStatusChangeException(String message) {
        super(message);
    }
}
