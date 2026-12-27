package com.vacaciones.vacaciones_api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@org.hibernate.annotations.DynamicUpdate
public class Trip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
    private Long id;

    @jakarta.persistence.Version
    private long version;
    public long getVersion() { return version; }

    private String title;
    private String destination;

    private LocalDate startDate;
    private LocalDate endDate;

    private String status;

    @Column(precision = 15, scale = 2)
    private BigDecimal estimatedBudget;
    @Column(precision = 15, scale = 2)
    private BigDecimal actualCost;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @JsonIgnore
    @OneToMany(mappedBy = "trip", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Activity> activities = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "trip", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Booking> bookings = new ArrayList<>();

    @Column(length = 2000)
    private String notes;

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }

    public String getTitle(){
        return title;
    }

    public void setTitle(String title){
        this.title = title;
    }

    public String getDestination(){
        return destination;
    }

    public void setDestination(String destination){
        this.destination = destination;
    }

    public LocalDate getStartDate(){
        return startDate;
    }

    public void setStartDate(LocalDate startDate){
        this.startDate = startDate;
    }

    public LocalDate getEndDate(){
        return endDate;
    }

    public void setEndDate(LocalDate endDate){
        this.endDate = endDate;
    }

    public String getStatus(){
        return status;
    }

    public void setStatus(String status){
        this.status = status;
    }

    public BigDecimal getEstimatedBudget(){
        return estimatedBudget;
    }

    public void setEstimatedBudget(BigDecimal estimatedBudget){
        this.estimatedBudget = estimatedBudget;
    }

    public BigDecimal getActualCost(){
        return actualCost;
    }

    public void setActualCost(BigDecimal actualCost){
        this.actualCost = actualCost;
    }

    public String getNotes(){
        return notes;
    }

    public void setNotes(String notes){
        this.notes = notes;
    }

    public User getUser(){
        return user;
    }

    public void setUser(User user){
        this.user = user;
    }

    public List<Activity> getActivities() {
        return activities;
    }

    public void setActivities(List<Activity> activities) {
        this.activities = activities;
    }

    public List<Booking> getBookings() {
        return bookings;
    }

    public void setBookings(List<Booking> bookings) {
        this.bookings = bookings;
    }

    public void addActivity(Activity activity) {
        activities.add(activity);
        activity.setTrip(this);
    }

    public void removeActivity(Activity activity) {
        activities.remove(activity);
        activity.setTrip(null);
    }

    public void addBooking(Booking booking) {
        bookings.add(booking);
        booking.setTrip(this);
    }

    public void removeBooking(Booking booking) {
        bookings.remove(booking);
        booking.setTrip(null);
    }

}





