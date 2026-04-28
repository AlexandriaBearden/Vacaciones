package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.Booking;
import com.vacaciones.vacaciones_api.repository.BookingRepository;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200",
            methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class BookingController {

    private final BookingRepository bookingRepository;
    private final TripRepository tripRepository;

    public BookingController(BookingRepository bookingRepository, TripRepository tripRepository) {
        this.bookingRepository = bookingRepository;
        this.tripRepository = tripRepository;
    }

    @GetMapping("/trips/{tripId}/bookings")
    public ResponseEntity<List<Booking>> getBookings(@PathVariable Long tripId) {
      return tripRepository.findById(tripId)
              .map(trip -> ResponseEntity.ok(bookingRepository.findByTrip(trip)))
              .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/trips/{tripId}/bookings")
    public ResponseEntity<Booking> createBooking(@PathVariable Long tripId, @RequestBody Booking booking) {
        return tripRepository.findById(tripId)
                .map(trip -> {
                    booking.setTrip(trip);
                    return ResponseEntity.ok(bookingRepository.save(booking));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/bookings/{id}")
    public ResponseEntity<Booking> updateBooking(@PathVariable Long id, @RequestBody Booking booking) {
        return bookingRepository.findById(id)
                .map(existing -> {
                    existing.setType(booking.getType());
                    existing.setProvider(booking.getProvider());
                    existing.setBookingDate(booking.getBookingDate());
                    existing.setConfirmationNumber(booking.getConfirmationNumber());
                    existing.setCost(booking.getCost());
                    existing.setNotes(booking.getNotes());
                    return ResponseEntity.ok(bookingRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/bookings/{id}")
    public ResponseEntity<?> deleteBooking(@PathVariable Long id) {
        if (!bookingRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        bookingRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
