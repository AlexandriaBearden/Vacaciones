package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Booking;
import com.vacaciones.vacaciones_api.repository.BookingRepository;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingRepository bookingRepository;
    private final TripRepository tripRepository;

    public BookingController(BookingRepository bookingRepository, TripRepository tripRepository) {
        this.bookingRepository = bookingRepository;
        this.tripRepository = tripRepository;
    }

    @GetMapping("/trips/{tripId}/bookings")
    public ResponseEntity<List<Booking>> getBookings(Principal caller, @PathVariable Long tripId) {
      return tripRepository.findByIdAndUser_Username(tripId, caller.getName())
              .map(trip -> ResponseEntity.ok(bookingRepository.findByTrip(trip)))
              .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/trips/{tripId}/bookings")
    public ResponseEntity<Booking> createBooking(Principal caller, @PathVariable Long tripId, @RequestBody Requests.BookingInput input) {
        return tripRepository.findByIdAndUser_Username(tripId, caller.getName())
                .map(trip -> {
                    var booking = new Booking();
                    booking.setTrip(trip);
                    input.apply(booking);
                    return ResponseEntity.ok(bookingRepository.save(booking));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/bookings/{id}")
    public ResponseEntity<Booking> updateBooking(Principal caller, @PathVariable Long id, @RequestBody Requests.BookingInput input) {
        return bookingRepository.findByIdAndTrip_User_Username(id, caller.getName())
                .map(existing -> {
                    input.apply(existing);
                    return ResponseEntity.ok(bookingRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @org.springframework.transaction.annotation.Transactional
    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<?> deleteBooking(Principal caller, @PathVariable Long id) {
        var owned = bookingRepository.findByIdAndTrip_User_Username(id, caller.getName());
        if (owned.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        bookingRepository.delete(owned.get());
        return ResponseEntity.noContent().build();
    }
}
