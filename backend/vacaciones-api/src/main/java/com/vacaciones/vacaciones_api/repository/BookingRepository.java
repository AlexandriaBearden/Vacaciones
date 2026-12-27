package com.vacaciones.vacaciones_api.repository;

import com.vacaciones.vacaciones_api.model.Booking;
import com.vacaciones.vacaciones_api.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByTrip(Trip trip);
    java.util.Optional<Booking> findByIdAndTrip_User_Username(Long id, String username);
}
