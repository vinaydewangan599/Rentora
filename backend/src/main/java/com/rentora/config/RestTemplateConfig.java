package com.rentora.config;

import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;

/**
 * No RestTemplate bean existed anywhere in the project — Cloudinary
 * uploads happen client-side, and Razorpay uses its own SDK client.
 * GeocodingService is the first place the backend calls a third-party
 * HTTP API directly, so this bean is added here rather than
 * instantiating `new RestTemplate()` inline in the service (the
 * standard Spring Boot pattern, and it lets timeouts be configured in
 * one place for any future outbound HTTP integration).
 */
@Configuration
public class RestTemplateConfig {

    @Bean
    public RestTemplate restTemplate(RestTemplateBuilder builder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(5000);
        return builder.requestFactory(() -> factory).build();
    }
}