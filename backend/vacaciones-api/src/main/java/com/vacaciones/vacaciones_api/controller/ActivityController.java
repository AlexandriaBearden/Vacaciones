package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Activity;
import com.vacaciones.vacaciones_api.repository.ActivityRepository;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;


@RestController
@RequestMapping("/api")
public class ActivityController {

    private final ActivityRepository activityRepository;
    private final TripRepository tripRepository;

    public ActivityController(ActivityRepository activityRepository, TripRepository tripRepository) {
        this.activityRepository = activityRepository;
        this.tripRepository = tripRepository;
    }

    @GetMapping("/trips/{tripId}/activities")
    public ResponseEntity<List<Activity>> getActivities(Principal caller, @PathVariable Long tripId) {
        return tripRepository.findByIdAndUser_Username(tripId, caller.getName())
                .map(trip -> ResponseEntity.ok(activityRepository.findByTrip(trip)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/activities/{id}")
    public ResponseEntity<Activity> updateActivity(Principal caller, @PathVariable Long id, @RequestBody Requests.ActivityInput input) {
        return activityRepository.findByIdAndTrip_User_Username(id, caller.getName())
                .map(existing -> {
                    input.apply(existing);
                    return ResponseEntity.ok(activityRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/trips/{tripId}/activities")
    public ResponseEntity<Activity> createActivity(Principal caller, @PathVariable Long tripId, @RequestBody Requests.ActivityInput input) {
        return tripRepository.findByIdAndUser_Username(tripId, caller.getName())
                .map(trip -> {
                    var activity = new Activity();
                    activity.setTrip(trip);
                    input.apply(activity);
                    return ResponseEntity.ok(activityRepository.save(activity));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @org.springframework.transaction.annotation.Transactional
    @DeleteMapping("/activities/{id}")
    public ResponseEntity<Void> deleteActivity(Principal caller, @PathVariable Long id) {
        var owned = activityRepository.findByIdAndTrip_User_Username(id, caller.getName());
        if (owned.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        activityRepository.delete(owned.get());
        return ResponseEntity.noContent().build();
    }

}
