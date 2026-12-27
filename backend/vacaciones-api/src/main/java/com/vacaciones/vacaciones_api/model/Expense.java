package com.vacaciones.vacaciones_api.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
public class Expense {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @jakarta.persistence.Version
    private long version;
    public long getVersion() { return version; }
    @JsonIgnore
    @ManyToOne(optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Trip trip;
    @Column(length = 120, nullable = false)
    private String description;
    @Column(precision = 15, scale = 2, nullable = false)
    private BigDecimal amount;
    @Column(nullable = false)
    private LocalDate spentOn;

    protected Expense() {}
    public Expense(Trip trip) { this.trip = trip; }
    public Long getId() { return id; }
    public String getDescription() { return description; }
    public BigDecimal getAmount() { return amount; }
    public LocalDate getSpentOn() { return spentOn; }

    public void edit(String description, BigDecimal amount, LocalDate spentOn) {
        this.description = description;
        this.amount = amount;
        this.spentOn = spentOn;
    }
}
