package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.dtos.ChargerResponse;
import com.biernatmdev.greencharge.repositories.ChargerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static java.util.stream.Collectors.toList;

@Service
@RequiredArgsConstructor
public class ChargerService {
    private final ChargerRepository chargerRepository;

    @Transactional
    public List<ChargerResponse> getAllChargers() {
        return chargerRepository.findAll().stream()
                .map(charger -> ChargerResponse.from(charger))
                .toList();
    }
}
