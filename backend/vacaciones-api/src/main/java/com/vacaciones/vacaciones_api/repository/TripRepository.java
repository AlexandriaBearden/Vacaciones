package com.vacaciones.vacaciones_api.repository;

import com.vacaciones.vacaciones_api.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TripRepository extends JpaRepository<Trip, Long> {


}
