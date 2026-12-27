package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Activity;
import com.vacaciones.vacaciones_api.model.SavedPlace;
import com.vacaciones.vacaciones_api.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/places")
@Transactional
public class SavedPlaceController {
    private final SavedPlaceRepository places;
    private final TripRepository trips;
    private final ActivityRepository activities;

    public SavedPlaceController(SavedPlaceRepository places, TripRepository trips, ActivityRepository activities) {
        this.places = places;
        this.trips = trips;
        this.activities = activities;
    }

    private SavedPlace owned(Principal caller, Long tripId, Long id) {
        return places.findByIdAndTrip_IdAndTrip_User_Username(id, tripId, caller.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public org.springframework.http.ResponseEntity<?> failure(ResponseStatusException error) {
        String message = error.getStatusCode().value() == 409 ? "Place already scheduled." : "Trip or place not found.";
        return org.springframework.http.ResponseEntity.status(error.getStatusCode())
                .body(java.util.Map.of("message", message));
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<SavedPlace> list(Principal caller, @PathVariable Long tripId) {
        return trips.findByIdAndUser_Username(tripId, caller.getName())
                .map(places::findByTripOrderByIdDesc)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PostMapping
    public SavedPlace create(Principal caller, @PathVariable Long tripId, @RequestBody Requests.PlaceInput input) {
        var trip = trips.findByIdAndUser_Username(tripId, caller.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var place = new SavedPlace(trip);
        input.apply(place);
        return places.save(place);
    }

    @PutMapping("/{id}")
    public SavedPlace edit(Principal caller, @PathVariable Long tripId, @PathVariable Long id,
                           @RequestBody Requests.PlaceInput input) {
        var place = owned(caller, tripId, id);
        input.apply(place);
        return place;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(Principal caller, @PathVariable Long tripId, @PathVariable Long id) {
        places.delete(owned(caller, tripId, id));
    }

    @PostMapping("/{id}/activity")
    public Activity schedule(Principal caller, @PathVariable Long tripId, @PathVariable Long id,
                             @RequestBody Requests.ActivityInput input) {
        var place = owned(caller, tripId, id);
        if (place.getActivityId() != null) throw new ResponseStatusException(HttpStatus.CONFLICT);
        var activity = new Activity();
        activity.setTrip(place.getTrip());
        input.apply(activity);
        place.schedule(activities.save(activity));
        return activity;
    }
}
