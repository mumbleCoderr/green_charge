package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.dtos.ChargerResponse;
import com.biernatmdev.greencharge.repositories.ChargerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChargerService {
    private final ChargerRepository chargerRepository;

    @Transactional
    public List<ChargerResponse> getAllChargers() {
        return chargerRepository.findAll().stream()
                .map(charger -> new ChargerResponse(
                        charger.getChargerId(),
                        charger.getName(),
                        charger.getCode(),
                        charger.getAddress(),
                        charger.getCity(),
                        charger.getLatitude(),
                        charger.getLongitude()
                ))
                .toList();
    }
}
