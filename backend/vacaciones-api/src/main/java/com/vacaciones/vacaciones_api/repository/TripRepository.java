package com.vacaciones.vacaciones_api.repository;

import com.vacaciones.vacaciones_api.model.Trip;
import com.vacaciones.vacaciones_api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TripRepository extends JpaRepository<Trip, Long> {
    List<Trip> findByUser(User user);
    java.util.Optional<Trip> findByIdAndUser_Username(Long id, String username);
}
