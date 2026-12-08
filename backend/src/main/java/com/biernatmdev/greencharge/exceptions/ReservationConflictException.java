package com.biernatmdev.greencharge.exceptions;

public class ReservationConflictException extends RuntimeException{
    public ReservationConflictException(String message) {
        super(message);
    }
}
