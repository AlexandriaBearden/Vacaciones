package com.vacaciones.vacaciones_api.model;

import jakarta.persistence.*;

@Entity
@org.hibernate.annotations.DynamicUpdate
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
    private Long id;

    @jakarta.persistence.Version
    private long version;
    public long getVersion() { return version; }

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private String password;
    @org.hibernate.annotations.OptimisticLock(excluded = true)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private String recoveryHash;
    private long credentialRevision;

    public String getRecoveryHash() { return recoveryHash; }
    public void setRecoveryHash(String hash) { recoveryHash = hash; }
    public long getCredentialRevision() { return credentialRevision; }
    public void rotatePassword(String encoded) {
        password = encoded;
        recoveryHash = null;
        credentialRevision++;
    }

    private String firstName;
    private String homeCity;
    private String homeState;
    private String preferredCurrency;
    private String preferredTemperatureUnit;
    private String travelStyle;


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getHomeCity() {
        return homeCity;
    }

    public void setHomeCity(String homeCity) {
        this.homeCity = homeCity;
    }

    public String getHomeState() {
        return homeState;
    }

    public void setHomeState(String homeState) {
        this.homeState = homeState;
    }

    public String getPreferredCurrency() {
        return preferredCurrency;
    }

    public void setPreferredCurrency(String preferredCurrency) {
        this.preferredCurrency = preferredCurrency;
    }

    public String getPreferredTemperatureUnit() {
        return preferredTemperatureUnit;
    }

    public void setPreferredTemperatureUnit(String preferredTemperatureUnit) {
        this.preferredTemperatureUnit = preferredTemperatureUnit;
    }

    public String getTravelStyle() {
        return travelStyle;
    }

    public void setTravelStyle(String travelStyle) {
        this.travelStyle = travelStyle;
    }
}
