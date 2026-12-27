package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.*;
import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.Currency;
import java.util.List;

final class Requests {
    static class Invalid extends RuntimeException {
        Invalid(String message) { super(message); }
    }

    private static boolean missing(String value) {
        return value == null || value.isBlank();
    }

    private static void required(String value, String field) {
        if (missing(value)) throw new Invalid(field + " is required.");
    }

    private static void lengths(int max, String... values) {
        for (String value : values)
            if (value != null && value.length() > max)
                throw new Invalid("Text exceeds " + max + " characters.");
    }

    private static void money(BigDecimal value) {
        if (value != null && (value.signum() < 0 || value.scale() > 2 ||
                value.precision() - (long) value.scale() > 13))
            throw new Invalid("Enter an amount from 0 to 9999999999999.99 with at most two decimal places.");
    }

    private static void currency(String code) {
        if (missing(code)) return;
        try { Currency.getInstance(code); }
        catch (IllegalArgumentException e) { throw new Invalid("Invalid currency code."); }
    }

    private static LocalDate date(String value, LocalDate start, LocalDate end) {
        required(value, "Date");
        try {
            var day = LocalDate.parse(value);
            if (start == null || end == null || day.isBefore(start) || day.isAfter(end))
                throw new Invalid("Activity and reservation dates must fall within the trip.");
            return day;
        } catch (DateTimeParseException e) {
            throw new Invalid("Enter a valid date in YYYY-MM-DD format.");
        }
    }

    private static void checkVersion(Long supplied, long current) {
        if (supplied != null && supplied != current)
            throw new org.springframework.dao.OptimisticLockingFailureException("Stale edit");
    }

    record TripInput(Long version, String title, String destination, LocalDate startDate, LocalDate endDate,
                     String status, BigDecimal estimatedBudget, BigDecimal actualCost, String notes) {
        void apply(Trip target) {
            checkVersion(version, target.getVersion());
            required(title, "Title");
            required(destination, "Destination");
            lengths(255, title, destination);
            lengths(2000, notes);
            if (startDate == null || endDate == null || startDate.getYear() < 1000 ||
                    endDate.getYear() > 9999 || endDate.isBefore(startDate))
                throw new Invalid("Enter a valid trip date range.");
            if (status != null && !List.of("Planning", "Booked", "In Progress", "Completed", "Canceled").contains(status))
                throw new Invalid("Invalid trip status.");
            money(estimatedBudget);
            money(actualCost);
            if (!startDate.equals(target.getStartDate()) || !endDate.equals(target.getEndDate())) {
                for (var item : target.getActivities()) date(item.getActivityDate(), startDate, endDate);
                for (var item : target.getBookings()) {
                    date(item.getBookingDate(), startDate, endDate);
                    if (!missing(item.getEndDate())) date(item.getEndDate(), startDate, endDate);
                }
            }
            target.setTitle(title.strip());
            target.setDestination(destination.strip());
            target.setStartDate(startDate);
            target.setEndDate(endDate);
            target.setStatus(status == null ? "Planning" : status);
            target.setEstimatedBudget(estimatedBudget);
            target.setActualCost(actualCost);
            target.setNotes(notes);
        }
    }

    record ActivityInput(Long version, String startTime, String endTime, String name, String activityDate, String location, String notes) {
        void apply(Activity target) {
            checkVersion(version, target.getVersion());
            required(name, "Activity name");
            lengths(255, name, location, notes);
            date(activityDate, target.getTrip().getStartDate(), target.getTrip().getEndDate());
            for (String time : new String[]{startTime, endTime})
                if (!missing(time) && !time.matches("([01][0-9]|2[0-3]):[0-5][0-9]"))
                    throw new Invalid("Enter times as HH:mm.");
            if (!missing(endTime) && (missing(startTime) || endTime.compareTo(startTime) <= 0))
                throw new Invalid("End time must follow the start time.");
            target.setStartTime(missing(startTime) ? null : startTime);
            target.setEndTime(missing(endTime) ? null : endTime);
            target.setName(name.strip());
            target.setActivityDate(activityDate);
            target.setLocation(location);
            target.setNotes(notes);
        }
    }

    record BookingInput(Long version, String type, String provider, String bookingDate, String confirmationNumber,
                        BigDecimal cost, String reference, String origin, String destination, String endDate,
                        String startTime, String endTime, Integer quantity, String status, String currency,
                        String bookingLink, String notes, Boolean paid) {
        void apply(Booking target) {
            checkVersion(version, target.getVersion());
            required(type, "Reservation type");
            required(provider, "Provider");
            lengths(255, provider, confirmationNumber, reference, origin, destination, notes, currency,
                    startTime, endTime, endDate);
            lengths(2048, bookingLink);
            if (!List.of("Flight", "Transportation", "Accommodation", "Dining", "Experience", "Other").contains(type))
                throw new Invalid("Invalid reservation type.");
            if (status != null && !List.of("Confirmed", "Pending", "Cancelled").contains(status))
                throw new Invalid("Invalid reservation status.");
            boolean route = type.equals("Flight") || type.equals("Transportation");
            boolean stay = type.equals("Accommodation");
            if (route) {
                required(origin, "Origin");
                required(destination, "Destination");
            }
            Trip trip = target.getTrip();
            var start = date(bookingDate, trip.getStartDate(), trip.getEndDate());
            if (route || stay || !missing(endDate)) {
                var end = date(endDate, start, trip.getEndDate());
                if (stay && end.equals(start)) throw new Invalid("Select at least one night.");
            }
            for (String time : new String[]{startTime, endTime}) {
                if (missing(time)) continue;
                try { LocalTime.parse(time); }
                catch (DateTimeParseException e) { throw new Invalid("Invalid reservation time."); }
            }
            if (quantity != null && quantity < 1) throw new Invalid("Quantity must be positive.");
            money(cost);
            Requests.currency(currency);
            if (!missing(bookingLink)) {
                try {
                    URI link = URI.create(bookingLink);
                    if (link.getHost() == null || !("https".equalsIgnoreCase(link.getScheme()) ||
                            "http".equalsIgnoreCase(link.getScheme()))) throw new IllegalArgumentException();
                } catch (IllegalArgumentException e) { throw new Invalid("Enter an HTTP or HTTPS booking link."); }
            }
            target.setType(type);
            target.setProvider(provider.strip());
            target.setBookingDate(bookingDate);
            target.setConfirmationNumber(confirmationNumber);
            if ((paid == null ? target.isPaid() : paid) && cost == null)
                throw new Invalid("Enter a cost for a paid reservation.");
            if (paid != null) target.setPaid(paid);
            target.setCost(cost);
            target.setReference(reference);
            target.setOrigin(origin);
            target.setDestination(destination);
            target.setEndDate(endDate);
            target.setStartTime(startTime);
            target.setEndTime(endTime);
            target.setQuantity(quantity);
            target.setStatus(status == null ? "Confirmed" : status);
            target.setCurrency(missing(currency) ? "USD" : currency);
            target.setBookingLink(bookingLink);
            target.setNotes(notes);
        }
    }

    record Registration(String username, String password, String firstName, String homeCity, String homeState,
                        String preferredCurrency, String preferredTemperatureUnit, String travelStyle) {
        User create() {
            required(username, "Username");
            required(password, "Password");
            lengths(255, username);
            if (password.length() < 8 || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
                throw new Invalid("Password must have at least 8 characters and at most 72 bytes.");
            User user = new User();
            user.setUsername(username.strip());
            new Profile(null, firstName, homeCity, homeState, preferredCurrency, preferredTemperatureUnit, travelStyle).apply(user);
            return user;
        }
    }

    record Profile(Long version, String firstName, String homeCity, String homeState, String preferredCurrency,
                   String preferredTemperatureUnit, String travelStyle) {
        void apply(User user) {
            checkVersion(version, user.getVersion());
            lengths(255, firstName, homeCity, homeState, preferredCurrency, preferredTemperatureUnit, travelStyle);
            currency(preferredCurrency);
            user.setFirstName(firstName);
            user.setHomeCity(homeCity);
            user.setHomeState(homeState);
            user.setPreferredCurrency(preferredCurrency);
            user.setPreferredTemperatureUnit(preferredTemperatureUnit);
            user.setTravelStyle(travelStyle);
        }
    }

    record PlaceInput(Long version, String name, String location, String category, String notes) {
        void apply(SavedPlace place) {
            checkVersion(version, place.getVersion());
            required(name, "Name");
            required(location, "Location");
            required(category, "Category");
            lengths(120, name);
            lengths(200, location);
            lengths(255, notes);
            if (!List.of("Sights", "Food & drink", "Parks", "Shopping", "Other").contains(category))
                throw new Invalid("Invalid place category.");
            place.edit(name.strip(), location.strip(), category, notes == null ? "" : notes);
        }
    }

    record ExpenseInput(Long version, String description, BigDecimal amount, LocalDate spentOn) {
        void apply(Expense expense) {
            checkVersion(version, expense.getVersion());
            required(description, "Description");
            lengths(120, description);
            money(amount);
            if (amount == null || amount.signum() <= 0)
                throw new Invalid("Enter an expense amount greater than zero.");
            if (spentOn == null || spentOn.getYear() < 1000 || spentOn.getYear() > 9999)
                throw new Invalid("Enter a valid expense date.");
            expense.edit(description.strip(), amount, spentOn);
        }
    }

    record BudgetInput(Long version, BigDecimal estimatedBudget) {
        void apply(Trip trip) {
            checkVersion(version, trip.getVersion());
            if (estimatedBudget == null) throw new Invalid("Enter an estimated budget.");
            money(estimatedBudget);
            trip.setEstimatedBudget(estimatedBudget);
        }
    }
}
