package com.biernatmdev.greencharge.clients;

import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse;
import com.biernatmdev.greencharge.exceptions.ForecastUnavailableException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Instant;

@Component
public class NesoClient {
    private final RestClient restClient;

    public NesoClient(@Value("${neso.api.base-url}") String baseUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    public NesoGenerationMixResponse getIntervalGenerationMix(Instant from, Instant to){
        try {
            return restClient.get()
                    .uri("/generation/" + from + "/" + to)
                    .retrieve()
                    .body(NesoGenerationMixResponse.class);
        }catch (RestClientException e){
            throw new ForecastUnavailableException("Could not fetch generation mix from NESO service", e);
        }
    }
}
