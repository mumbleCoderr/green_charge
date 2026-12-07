package com.biernatmdev.greencharge.models;

import java.util.Arrays;

public enum CleanEnergyFuelName {
    BIOMASS, NUCLEAR, HYDRO, WIND, SOLAR;

    public static boolean isCleanFuel(String fuelName){
        return Arrays.stream(CleanEnergyFuelName.values())
                .anyMatch(v -> v.name().equalsIgnoreCase(fuelName));
    }
}
