package com.biernatmdev.greencharge.exceptions;

public class ForecastUnavailableException extends RuntimeException{
    public ForecastUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }

    public ForecastUnavailableException(String message) {
        super(message);
    }
}
