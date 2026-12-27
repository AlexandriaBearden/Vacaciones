package com.vacaciones.vacaciones_api.repository;

import com.vacaciones.vacaciones_api.model.Activity;
import com.vacaciones.vacaciones_api.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ActivityRepository extends JpaRepository<Activity, Long> {
    List<Activity> findByTrip(Trip trip);
    java.util.Optional<Activity> findByIdAndTrip_User_Username(Long id, String username);
}
