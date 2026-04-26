package com.vacaciones.vacaciones_api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Booking extends TripItem {

    private String type;
    private String provider;
    private String bookingDate;
    private String confirmationNumber;
    private Double cost;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    @JsonIgnore
    private Trip trip;

    public String getType() {
        return type;
    }

    public String getProvider() {
        return provider;
    }

    public String getBookingDate() {
        return bookingDate;
    }

    public String getConfirmationNumber() {
        return confirmationNumber;
    }

    public Double getCost() {
        return cost;
    }

    public Trip getTrip() {
        return trip;
    }

    public void setType(String type) {
        this.type = type;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public void setBookingDate(String bookingDate) {
        this.bookingDate = bookingDate;
    }

    public void setConfirmationNumber(String confirmationNumber) {
        this.confirmationNumber = confirmationNumber;
    }

    public void setCost(Double cost) {
        this.cost = cost;
    }

    public void setTrip(Trip trip) {
        this.trip = trip;
    }

}
