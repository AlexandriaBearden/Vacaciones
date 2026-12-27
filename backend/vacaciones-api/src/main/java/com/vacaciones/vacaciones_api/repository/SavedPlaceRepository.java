package com.vacaciones.vacaciones_api.repository;

import com.vacaciones.vacaciones_api.model.SavedPlace;
import com.vacaciones.vacaciones_api.model.Trip;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import java.util.List;
import java.util.Optional;

public interface SavedPlaceRepository extends JpaRepository<SavedPlace, Long> {
    List<SavedPlace> findByTripOrderByIdDesc(Trip trip);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<SavedPlace> findByIdAndTrip_IdAndTrip_User_Username(Long id, Long tripId, String username);
}
