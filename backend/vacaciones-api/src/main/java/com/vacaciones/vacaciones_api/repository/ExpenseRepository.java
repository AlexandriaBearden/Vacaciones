package com.vacaciones.vacaciones_api.repository;

import com.vacaciones.vacaciones_api.model.Expense;
import com.vacaciones.vacaciones_api.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByTripOrderBySpentOnDescIdDesc(Trip trip);
    Optional<Expense> findByIdAndTrip_IdAndTrip_User_Username(Long id, Long tripId, String username);
}
