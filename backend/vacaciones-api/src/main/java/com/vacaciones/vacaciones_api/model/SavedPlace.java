package com.vacaciones.vacaciones_api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
public class SavedPlace {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @jakarta.persistence.Version
    private long version;
    public long getVersion() { return version; }

    @JsonIgnore
    @ManyToOne(optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Trip trip;

    @JsonIgnore
    @OneToOne
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private Activity activity;

    @Column(length = 120, nullable = false)
    private String name;
    @Column(length = 200, nullable = false)
    private String location;
    @Column(length = 30, nullable = false)
    private String category;
    @Column(nullable = false)
    private String notes;

    protected SavedPlace() {}
    public SavedPlace(Trip trip) { this.trip = trip; }

    public Long getId() { return id; }
    public Trip getTrip() { return trip; }
    public Long getActivityId() { return activity == null ? null : activity.getId(); }
    public void schedule(Activity activity) { this.activity = activity; }
    public String getName() { return name; }
    public String getLocation() { return location; }
    public String getCategory() { return category; }
    public String getNotes() { return notes; }

    public void edit(String name, String location, String category, String notes) {
        this.name = name;
        this.location = location;
        this.category = category;
        this.notes = notes;
    }
}
