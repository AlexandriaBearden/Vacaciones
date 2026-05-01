package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Trip;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import com.vacaciones.vacaciones_api.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@CrossOrigin(origins = "http://localhost:4200",
             methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class TripController {

    private final TripRepository repository;
    private final UserRepository userRepository;

    public TripController(TripRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Trip>> getTripsByUser(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(repository.findByUser(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Trip> getById(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/user/{userId}")
    public ResponseEntity<Trip> create(@PathVariable Long userId, @RequestBody Trip trip) {
        return userRepository.findById(userId)
                .map(user -> {
                    trip.setUser(user);
                    return ResponseEntity.ok(repository.save(trip));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Trip> update(@PathVariable Long id, @RequestBody Trip trip) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setTitle(trip.getTitle());
                    existing.setDestination(trip.getDestination());
                    existing.setStartDate(trip.getStartDate());
                    existing.setEndDate(trip.getEndDate());
                    existing.setStatus(trip.getStatus());
                    existing.setEstimatedBudget(trip.getEstimatedBudget());
                    existing.setActualCost(trip.getActualCost());
                    existing.setNotes(trip.getNotes());
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());

    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
