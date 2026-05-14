package com.vacaciones.vacaciones_api.model;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

 class TripItemTest {

     @Test
     void activityShouldStoreInheritedNotes() {
         Activity activity = new Activity();

         activity.setNotes("Museum visit");

         assertEquals(activity.getNotes(), "Museum visit");
     }

     @Test
     void bookingShouldStoreBookingCost() {
         Booking booking = new Booking();

         booking.setCost(250.00);

         assertEquals(booking.getCost(), 250.00);
     }

}
