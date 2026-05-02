package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Activity;
import com.vacaciones.vacaciones_api.model.TripItem;
import com.vacaciones.vacaciones_api.repository.ActivityRepository;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200",
             methods = {RequestMethod.GET, RequestMethod.DELETE, RequestMethod.PUT, RequestMethod.POST, RequestMethod.OPTIONS})
public class ActivityController {

    private final ActivityRepository activityRepository;
    private final TripRepository tripRepository;

    public ActivityController(ActivityRepository activityRepository, TripRepository tripRepository) {
        this.activityRepository = activityRepository;
        this.tripRepository = tripRepository;
    }

    @GetMapping("/trips/{tripId}/activities")
    public ResponseEntity<List<Activity>> getActivities(@PathVariable Long tripId) {
        return tripRepository.findById(tripId)
                .map(trip -> ResponseEntity.ok(activityRepository.findByTrip(trip)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/activities/{id}")
    public ResponseEntity<Activity> updateActivity(@PathVariable Long id, @RequestBody Activity activity) {
        return activityRepository.findById(id)
                .map(existing -> {
                    existing.setName(activity.getName());
                    existing.setActivityDate(activity.getActivityDate());
                    existing.setLocation(activity.getLocation());
                    existing.setNotes(activity.getNotes());
                    return ResponseEntity.ok(activityRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/trips/{tripId}/activities")
    public ResponseEntity<Activity> createActivity(@PathVariable Long tripId, @RequestBody Activity activity) {
        return tripRepository.findById(tripId)
                .map(trip -> {
                    activity.setTrip(trip);
                    Activity saved = activityRepository.save(activity);
                    logTripItem(saved);
                    return ResponseEntity.ok(saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/activities/{id}")
    public ResponseEntity<Void> deleteActivity(@PathVariable Long id) {
        if (!activityRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        activityRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void logTripItem(TripItem item) {
        System.out.println("Trip item ID: " + item.getId());
    }
}
