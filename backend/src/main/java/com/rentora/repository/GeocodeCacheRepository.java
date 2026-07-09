package com.rentora.repository;

import com.rentora.model.GeocodeCache;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface GeocodeCacheRepository extends JpaRepository<GeocodeCache, Long> {
    Optional<GeocodeCache> findByQueryKeyAndQueryType(String queryKey, String queryType);
}