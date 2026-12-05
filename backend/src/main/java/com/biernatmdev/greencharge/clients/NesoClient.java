package com.biernatmdev.greencharge.clients;

import com.biernatmdev.greencharge.dtos.NesoGenerationMixResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Instant;

@Component
public class NesoClient {
    private RestClient restClient;

    public NesoClient(@Value("${neso.api.base-url}") String baseUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    public NesoGenerationMixResponse getIntervalGenerationMix(Instant from, Instant to){
        return restClient.get()
                .uri("/generation/{from}/{to}", from, to)
                .retrieve()
                .body(NesoGenerationMixResponse.class);
    }
}
