package com.vacaciones.vacaciones_api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Activity extends TripItem {

    private String startTime;
    private String endTime;
    public String getStartTime() { return startTime; }
    public String getEndTime() { return endTime; }
    public void setStartTime(String value) { startTime = value; }
    public void setEndTime(String value) { endTime = value; }

    private String name;
    private String activityDate;
    private String location;

    @ManyToOne
    @JoinColumn(name = "trip_id")
    @JsonIgnore
    private Trip trip;

    public String getName() {
        return name;
    }

    public String getActivityDate() {
        return activityDate;
    }

    public String getLocation() {
        return location;
    }

    public Trip getTrip() {
        return trip;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setActivityDate(String activityDate) {
        this.activityDate = activityDate;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setTrip(Trip trip) {
        this.trip = trip;
    }

}
