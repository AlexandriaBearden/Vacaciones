package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Trip;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@CrossOrigin(origins = "http://localhost:4200")
public class TripController {

    private final TripRepository repository;
    private final TripRepository tripRepository;

    public TripController(TripRepository repository, TripRepository tripRepository) {
        this.repository = repository;
        this.tripRepository = tripRepository;
    }

    @GetMapping
    public List<Trip> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public Trip create(@RequestBody Trip trip) {
        return repository.save(trip);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Trip> update(@PathVariable Long id, @RequestBody Trip trip) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setTitle(trip.getTitle());
                    existing.setDestination(trip.getDestination());
                    existing.setStartDate(trip.getStartDate());
                    existing.setEndDate(trip.getEndDate());
                    existing.setNotes(trip.getNotes());
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());

    }

    @DeleteMapping("/{id}")
    public void deleteTrip(@PathVariable Long id) {
        tripRepository.deleteById(id);
    }
}
