package com.biernatmdev.greencharge.exceptions;

public class ChargerNotFoundException extends RuntimeException{
    public ChargerNotFoundException(String message) {
        super(message);
    }
}
