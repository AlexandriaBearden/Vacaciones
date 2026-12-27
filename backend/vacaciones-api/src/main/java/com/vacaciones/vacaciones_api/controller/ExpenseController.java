package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Expense;
import com.vacaciones.vacaciones_api.repository.ExpenseRepository;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/expenses")
@Transactional
public class ExpenseController {
    private final ExpenseRepository expenses;
    private final TripRepository trips;

    public ExpenseController(ExpenseRepository expenses, TripRepository trips) {
        this.expenses = expenses;
        this.trips = trips;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<Expense>> list(Principal caller, @PathVariable Long tripId) {
        return trips.findByIdAndUser_Username(tripId, caller.getName())
                .map(trip -> ResponseEntity.ok(expenses.findByTripOrderBySpentOnDescIdDesc(trip)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Expense> create(Principal caller, @PathVariable Long tripId,
                                          @RequestBody Requests.ExpenseInput input) {
        return trips.findByIdAndUser_Username(tripId, caller.getName())
                .map(trip -> {
                    var expense = new Expense(trip);
                    input.apply(expense);
                    return ResponseEntity.ok(expenses.save(expense));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Expense> update(Principal caller, @PathVariable Long tripId, @PathVariable Long id,
                                          @RequestBody Requests.ExpenseInput input) {
        return expenses.findByIdAndTrip_IdAndTrip_User_Username(id, tripId, caller.getName())
                .map(expense -> {
                    input.apply(expense);
                    return ResponseEntity.ok(expense);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Principal caller, @PathVariable Long tripId, @PathVariable Long id) {
        var expense = expenses.findByIdAndTrip_IdAndTrip_User_Username(id, tripId, caller.getName());
        if (expense.isEmpty()) return ResponseEntity.notFound().build();
        expenses.delete(expense.get());
        return ResponseEntity.noContent().build();
    }
}
