package com.biernatmdev.greencharge.services;

import com.biernatmdev.greencharge.dtos.ChargerResponse;
import com.biernatmdev.greencharge.entities.Charger;
import com.biernatmdev.greencharge.repositories.ChargerRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
public class ChargerServiceTest {

    @Mock
    private ChargerRepository chargerRepository;

    @InjectMocks
    private ChargerService chargerService;

    @Test
    void shouldMapChargerEntityToResponse() {
        UUID chargerId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        Charger charger = charger(chargerId, "Source London Charging Station", "GC-LON-01", "London");
        // jeśli dodasz sortowane zapytanie, zamień findAll() na jego nazwę
        given(chargerRepository.findAll()).willReturn(List.of(charger));

        List<ChargerResponse> chargers = chargerService.getAllChargers();

        assertThat(chargers).hasSize(1);
        ChargerResponse response = chargers.getFirst();
        assertThat(response.chargerId()).isEqualTo(chargerId);
        assertThat(response.name()).isEqualTo("Source London Charging Station");
        assertThat(response.code()).isEqualTo("GC-LON-01");
        assertThat(response.address()).isEqualTo("1 Test Street");
        assertThat(response.city()).isEqualTo("London");
        assertThat(response.latitude()).isEqualByComparingTo("51.511013");
        assertThat(response.longitude()).isEqualByComparingTo("-0.121981");
    }

    @Test
    void shouldKeepOrderOfChargersFromRepository() {
        given(chargerRepository.findAll()).willReturn(List.of(
                charger(UUID.randomUUID(), "First", "GC-BIR-01", "Birmingham"),
                charger(UUID.randomUUID(), "Second", "GC-LON-01", "London")));

        List<ChargerResponse> chargers = chargerService.getAllChargers();

        assertThat(chargers).extracting(ChargerResponse::code).containsExactly("GC-BIR-01", "GC-LON-01");
    }

    @Test
    void shouldReturnEmptyListWhenThereAreNoChargers() {
        given(chargerRepository.findAll()).willReturn(List.of());

        assertThat(chargerService.getAllChargers()).isEmpty();
    }

    private static Charger charger(UUID chargerId, String name, String code, String city) {
        Charger charger = new Charger();
        charger.setChargerId(chargerId);
        charger.setName(name);
        charger.setCode(code);
        charger.setAddress("1 Test Street");
        charger.setCity(city);
        charger.setLatitude(new BigDecimal("51.511013"));
        charger.setLongitude(new BigDecimal("-0.121981"));
        return charger;
    }
}
