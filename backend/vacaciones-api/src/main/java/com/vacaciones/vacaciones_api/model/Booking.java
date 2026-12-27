package com.vacaciones.vacaciones_api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;
import jakarta.persistence.Entity;
import jakarta.persistence.Column;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Booking extends TripItem {

    private boolean paid;

    public boolean isPaid() { return paid; }
    public void setPaid(boolean paid) { this.paid = paid; }

    private String type;
    private String provider;
    private String bookingDate;
    private String confirmationNumber;
    @Column(precision = 15, scale = 2)
    private BigDecimal cost;

    private String reference;
    private String origin;
    private String destination;
    private String endDate;
    private String startTime;
    private String endTime;
    private Integer quantity;
    private String status;
    private String currency;
    @Column(length = 2048)
    private String bookingLink;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    @JsonIgnore
    private Trip trip;

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getBookingLink() { return bookingLink; }
    public void setBookingLink(String bookingLink) { this.bookingLink = bookingLink; }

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

    public BigDecimal getCost() {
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

    public void setCost(BigDecimal cost) {
        this.cost = cost;
    }

    public void setTrip(Trip trip) {
        this.trip = trip;
    }

}
