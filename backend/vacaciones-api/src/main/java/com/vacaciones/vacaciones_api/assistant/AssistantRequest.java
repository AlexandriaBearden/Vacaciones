package com.vacaciones.vacaciones_api.assistant;

import java.util.List;

public class AssistantRequest {

    public String destination;
    public String startDate;
    public String endDate;
    public int daysUntilTrip;
    public Double estimatedBudget;
    public Double totalBookingCost;
    public String weatherDescription;
    public Double temperature;
    public String temperatureUnit;
    public List<String> activities;
    public List<String> bookings;

}
