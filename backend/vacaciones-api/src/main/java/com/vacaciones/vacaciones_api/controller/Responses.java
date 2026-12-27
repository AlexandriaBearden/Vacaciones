package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.*;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

// Apply the same output allowlist to collection and individual resource responses.
@RestControllerAdvice(basePackageClasses = Responses.class)
final class Responses implements ResponseBodyAdvice<Object> {
    @Override
    public boolean supports(MethodParameter method, Class<? extends HttpMessageConverter<?>> converter) {
        return true;
    }

    @Override
    public Object beforeBodyWrite(Object body, MethodParameter method, MediaType type,
            Class<? extends HttpMessageConverter<?>> converter, ServerHttpRequest req, ServerHttpResponse res) {
        if (body instanceof List<?> items) return items.stream().map(this::view).toList();
        return view(body);
    }

    record TripView(Long id, long version, String title, String destination,
            LocalDate startDate, LocalDate endDate, String status, BigDecimal estimatedBudget,
            BigDecimal actualCost, String notes) {}

    record ActivityView(Long id, long version, String name, String activityDate,
            String location, String notes, String startTime, String endTime) {}

    record BookingView(Long id, long version, String type, String provider,
            String bookingDate, String confirmationNumber, BigDecimal cost, String reference,
            String origin, String destination, String endDate, String startTime,
            String endTime, Integer quantity, String status, String currency,
            String bookingLink, String notes, boolean paid) {}

    record ExpenseView(Long id, long version, String description, BigDecimal amount,
            LocalDate spentOn) {}

    record SavedPlaceView(Long id, long version, String name, String location,
            String category, String notes, Long activityId) {}

    private Object view(Object body) {
        if (body instanceof Trip v)
            return new TripView(v.getId(), v.getVersion(), v.getTitle(), v.getDestination(),
                    v.getStartDate(), v.getEndDate(), v.getStatus(), v.getEstimatedBudget(),
                    v.getActualCost(), v.getNotes());
        if (body instanceof Activity v)
            return new ActivityView(v.getId(), v.getVersion(), v.getName(), v.getActivityDate(),
                    v.getLocation(), v.getNotes(), v.getStartTime(), v.getEndTime());
        if (body instanceof Booking v)
            return new BookingView(v.getId(), v.getVersion(), v.getType(), v.getProvider(),
                    v.getBookingDate(), v.getConfirmationNumber(), v.getCost(), v.getReference(),
                    v.getOrigin(), v.getDestination(), v.getEndDate(), v.getStartTime(),
                    v.getEndTime(), v.getQuantity(), v.getStatus(), v.getCurrency(),
                    v.getBookingLink(), v.getNotes(), v.isPaid());
        if (body instanceof Expense v)
            return new ExpenseView(v.getId(), v.getVersion(), v.getDescription(), v.getAmount(),
                    v.getSpentOn());
        if (body instanceof SavedPlace v)
            return new SavedPlaceView(v.getId(), v.getVersion(), v.getName(), v.getLocation(),
                    v.getCategory(), v.getNotes(), v.getActivityId());
        return body;
    }
}
