package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Trip;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import com.vacaciones.vacaciones_api.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    private final TripRepository repository;
    private final UserRepository userRepository;

    public TripController(TripRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Trip>> getTripsByUser(Principal caller, @PathVariable Long userId) {
        return userRepository.findByIdAndUsername(userId, caller.getName())
                .map(user -> ResponseEntity.ok(repository.findByUser(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Trip> getById(Principal caller, @PathVariable Long id) {
        return repository.findByIdAndUser_Username(id, caller.getName())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/user/{userId}")
    public ResponseEntity<Trip> create(Principal caller, @PathVariable Long userId, @RequestBody Requests.TripInput input) {
        return userRepository.findByIdAndUsername(userId, caller.getName())
                .map(user -> {
                    var trip = new Trip();
                    trip.setUser(user);
                    input.apply(trip);
                    return ResponseEntity.ok(repository.save(trip));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Trip> update(Principal caller, @PathVariable Long id, @RequestBody Requests.TripInput input) {
        return repository.findByIdAndUser_Username(id, caller.getName())
                .map(existing -> {
                    input.apply(existing);
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());

    }

    @org.springframework.transaction.annotation.Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Principal caller, @PathVariable Long id) {
        var owned = repository.findByIdAndUser_Username(id, caller.getName());
        if (owned.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        repository.delete(owned.get());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/budget")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<Trip> budget(Principal caller, @PathVariable Long id,
                                       @RequestBody Requests.BudgetInput input) {
        return repository.findByIdAndUser_Username(id, caller.getName())
                .map(trip -> {
                    input.apply(trip);
                    return ResponseEntity.ok(trip);
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
