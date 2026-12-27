package com.vacaciones.vacaciones_api;

import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {"server.address=127.0.0.1",
        "spring.datasource.url=jdbc:h2:mem:isolation;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop"})
class AccountIsolationTest {
    @LocalServerPort int port;
    final JsonMapper json = JsonMapper.builder().build();

    class Traveler {
        final CookieManager cookies = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
        final HttpClient browser = HttpClient.newBuilder().cookieHandler(cookies).build();
        final String credentials = "{\"username\":\"" + UUID.randomUUID() + "\",\"password\":\"sample-only-123\"}";
        long id;

        JsonNode call(String method, String path, String body, int expected) throws Exception {
            var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api" + path));
            if (!method.equals("GET")) {
                var token = call("GET", "/auth/csrf", "", 200).get("token").asString();
                request.header("X-CSRF-TOKEN", token).header("Content-Type", "application/json");
            }
            var response = browser.send(request.method(method, HttpRequest.BodyPublishers.ofString(body)).build(),
                HttpResponse.BodyHandlers.ofString());
            assertEquals(expected, response.statusCode(), method + " " + path);
            return response.body().startsWith("{") || response.body().startsWith("[")
                ? json.readTree(response.body()) : null;
        }

        void signUp() throws Exception {
            var profile = call("POST", "/auth/register", credentials, 200);
            assertFalse(profile.has("password"));
            id = profile.get("id").asLong();
            call("GET", "/auth/me", "", 401);
            call("POST", "/auth/login", credentials, 200);
            assertEquals(id, call("GET", "/auth/me", "", 200).get("id").asLong());
        }
    }

    @Test void failedSignInDoesNotStartAuthenticatedSession() throws Exception {
        var user = new Traveler();
        user.call("POST", "/auth/register", user.credentials, 200);
        user.call("POST", "/auth/login", user.credentials.replace("sample-only-123", "wrong-password"), 401);
        user.call("GET", "/auth/me", "", 401);
    }

    @Test void angularPreflightAllowsCredentialedRequests() throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/login"))
            .header("Origin", "http://localhost:4200")
            .header("Access-Control-Request-Method", "POST")
            .header("Access-Control-Request-Headers", "content-type,x-csrf-token")
            .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build();
        var response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.discarding());
        assertEquals(200, response.statusCode());
        assertEquals("http://localhost:4200", response.headers().firstValue("Access-Control-Allow-Origin").orElse(""));
        assertEquals("true", response.headers().firstValue("Access-Control-Allow-Credentials").orElse(""));
    }

    @Test void sessionRequiresCsrfAndEndsOnLogout() throws Exception {
        var user = new Traveler();
        user.signUp();
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/logout"))
            .POST(HttpRequest.BodyPublishers.noBody()).build();
        assertEquals(403, user.browser.send(request, HttpResponse.BodyHandlers.discarding()).statusCode());
        user.call("GET", "/auth/me", "", 200);
        user.call("POST", "/auth/logout", "{}", 204);
        user.call("GET", "/auth/me", "", 401);
    }

    @Test void onlyOwnerCanManageTripAndChildren() throws Exception {
        var owner = new Traveler();
        var other = new Traveler();
        var guest = new Traveler();
        owner.signUp();
        other.signUp();
        String profile = "/auth/users/" + owner.id;
        String trips = "/trips/user/" + owner.id;
        String data = "{\"title\":\"Japan\",\"destination\":\"Tokyo\",\"startDate\":\"2027-03-12\",\"endDate\":\"2027-03-19\"}";
        String trip = "/trips/" + owner.call("POST", trips, data, 200).get("id").asLong();
        for (var outsider : new Traveler[]{guest, other}) {
            int denied = outsider == guest ? 401 : 404;
            outsider.call("PUT", profile, "{}", denied);
            outsider.call("GET", trips, "", denied);
            outsider.call("POST", trips, data, denied);
            outsider.call("GET", trip, "", denied);
            outsider.call("PUT", trip, "{}", denied);
            outsider.call("DELETE", trip, "", denied);
        }
        owner.call("PUT", profile, "{\"firstName\":\"Alex\"}", 200);
        assertEquals(1, owner.call("GET", trips, "", 200).size());
        assertEquals("Japan", owner.call("GET", trip, "", 200).get("title").asString());
        owner.call("PUT", trip, data, 200);
        for (var kind : new String[]{"activities", "bookings"}) {
            String list = trip + "/" + kind;
            String item = kind.equals("activities") ? "{\"name\":\"Park\",\"activityDate\":\"2027-03-13\"}" : "{\"provider\":\"Hotel\",\"type\":\"Accommodation\",\"bookingDate\":\"2027-03-13\",\"endDate\":\"2027-03-15\"}";
            String resource = "/" + kind + "/" + owner.call("POST", list, item, 200).get("id").asLong();
            for (var outsider : new Traveler[]{guest, other}) {
                int denied = outsider == guest ? 401 : 404;
                outsider.call("GET", list, "", denied);
                outsider.call("POST", list, item, denied);
                outsider.call("PUT", resource, "{}", denied);
                outsider.call("DELETE", resource, "", denied);
            }
            var children = owner.call("GET", list, "", 200);
            assertEquals(1, children.size());
            String field = kind.equals("activities") ? "name" : "provider";
            assertEquals(json.readTree(item).get(field), children.get(0).get(field));
            owner.call("PUT", resource, item, 200);
            owner.call("DELETE", resource, "", 204);
            assertEquals(0, owner.call("GET", list, "", 200).size());
        }
        owner.call("DELETE", trip, "", 204);
        owner.call("GET", trip, "", 404);
    }

    @Test void rejectedWritesPreserveAmountsAndDates() throws Exception {
        var traveler = new Traveler();
        traveler.signUp();
        traveler.call("POST", "/auth/register", traveler.credentials, 409);
        String trips = "/trips/user/" + traveler.id;
        String data = """
            {"id":9999,"title":"Japan","destination":"Tokyo","startDate":"2027-03-12",
             "endDate":"2027-03-19","estimatedBudget":1234.56}
            """;
        for (String amount : new String[]{"-1", "0.001", "10000000000000"}) {
            assertTrue(traveler.call("POST", trips, data.replace("1234.56", amount), 400).has("message"));
        }
        traveler.call("POST", trips, data.replace("03-19", "03-11"), 400);
        traveler.call("POST", trips, data.replace("03-19", "02-30"), 400);
        assertEquals(0, traveler.call("GET", trips, "", 200).size());
        long id = traveler.call("POST", trips, data, 200).get("id").asLong();
        assertNotEquals(9999, id);
        String trip = "/trips/" + id;
        String list = trip + "/bookings";
        String item = """
            {"provider":"Museum","type":"Experience","bookingDate":"2027-03-16","cost":0.29,"quantity":2}
            """;
        traveler.call("POST", list, item.replace("03-16", "03-22"), 400);
        traveler.call("POST", list, item.replace(":2}", ":0}"), 400);
        long booking = traveler.call("POST", list, item, 200).get("id").asLong();
        traveler.call("PUT", "/bookings/" + booking, item.replace("0.29", "-1"), 400);
        traveler.call("PUT", trip, data.replace("03-19", "03-15"), 400);
        traveler.call("POST", trip + "/activities", """
            {"name":"Park","activityDate":"2027-03-22"}
            """, 400);
        assertEquals("0.29", traveler.call("GET", list, "", 200).get(0).get("cost").toString());
        var saved = traveler.call("GET", trip, "", 200);
        assertEquals("1234.56", saved.get("estimatedBudget").toString());
        assertEquals("2027-03-19", saved.get("endDate").asString());
        traveler.call("POST", "/auth/logout", "", 204);
        traveler.call("GET", trip, "", 401);
    }

    @Test void planningBelongsToOneTripAndSurvivesLogin() throws Exception {
        var owner = new Traveler();
        var other = new Traveler();
        owner.signUp();
        other.signUp();
        String data = """
            {"title":"Japan","destination":"Tokyo","startDate":"2027-03-12","endDate":"2027-03-19"}
            """;
        String trips = "/trips/user/" + owner.id;
        String trip = "/trips/" + owner.call("POST", trips, data, 200).get("id").asLong();
        String list = trip + "/places";
        String place = """
            {"name":"Garden","location":"Tokyo","category":"Parks","activityId":123}
            """;
        String activity = """
            {"name":"Garden","location":"Tokyo","activityDate":"2027-03-14"}
            """;
        String budget = """
            {"estimatedBudget":89.99,"title":"Ignore"}
            """;
        owner.call("POST", list, place.replace("Parks", "invalid"), 400);
        var saved = owner.call("POST", list, place, 200);
        assertTrue(saved.get("activityId").isNull());
        String path = list + "/" + saved.get("id").asLong();
        for (var user : new Traveler[]{new Traveler(), other}) {
            int code = user == other ? 404 : 401;
            user.call("GET", list, "", code);
            user.call("POST", list, place, code);
            user.call("PUT", path, place, code);
            user.call("DELETE", path, "", code);
            user.call("POST", path + "/activity", activity, code);
            user.call("PUT", trip + "/budget", budget, code);
        }
        owner.call("PUT", trip + "/budget", budget.replace("89.99", "-1"), 400);
        owner.call("PUT", trip + "/budget", budget, 200);
        owner.call("PUT", path, place.replace("Garden", "Park"), 200);
        var id = owner.call("POST", path + "/activity", activity, 200).get("id").asLong();
        owner.call("POST", path + "/activity", activity, 409);
        owner.call("POST", "/auth/logout", "", 204);
        owner.call("POST", "/auth/login", owner.credentials, 200);
        var loaded = owner.call("GET", list, "", 200).get(0);
        assertEquals("Park", loaded.get("name").asString());
        assertEquals(id, loaded.get("activityId").asLong());
        var updated = owner.call("GET", trip, "", 200);
        assertEquals("Japan", updated.get("title").asString());
        assertEquals("89.99", updated.get("estimatedBudget").toString());
        owner.call("DELETE", "/activities/" + id, "", 204);
        assertTrue(owner.call("GET", list, "", 200).get(0).get("activityId").isNull());
        owner.call("POST", path + "/activity", activity, 200);
        owner.call("DELETE", path, "", 204);
        assertEquals(1, owner.call("GET", trip + "/activities", "", 200).size());
        owner.call("POST", list, place, 200);
        owner.call("DELETE", trip, "", 204);
    }

    @Test void expensesAndPaidReservationsArePrivateAndPersistent() throws Exception {
        var owner = new Traveler();
        var other = new Traveler();
        owner.signUp();
        other.signUp();
        String data = """
            {"title":"Japan","destination":"Tokyo","startDate":"2027-03-12","endDate":"2027-03-19","actualCost":50}
            """;
        String trip = "/trips/" + owner.call("POST", "/trips/user/" + owner.id, data, 200).get("id").asLong();
        String list = trip + "/expenses";
        String expense = """
            {"description":"Lunch","amount":12.35,"spentOn":"2027-03-12"}
            """;
        String booking = """
            {"provider":"Garden","type":"Experience","bookingDate":"2027-03-13","paid":true,"cost":10}
            """;
        owner.call("POST", trip + "/bookings", booking.replace(":10}", ":null}"), 400);
        owner.call("POST", trip + "/bookings", booking, 200);
        for (String amount : new String[]{"0","-1","1.001","null"})
            owner.call("POST", list, expense.replace("12.35", amount), 400);
        String path = list + "/" + owner.call("POST", list, expense, 200).get("id").asLong();
        for (var user : new Traveler[]{new Traveler(), other}) {
            int code = user == other ? 404 : 401;
            user.call("GET", list, "", code);
            user.call("POST", list, expense, code);
            user.call("PUT", path, expense, code);
            user.call("DELETE", path, "", code);
        }
        owner.call("PUT", path, expense.replace("12.35", "13.37"), 200);
        owner.call("PUT", path, expense.replace("Lunch", " "), 400);
        owner.call("POST", "/auth/logout", "", 204);
        owner.call("POST", "/auth/login", owner.credentials, 200);
        assertTrue(owner.call("GET", trip + "/bookings", "", 200).get(0).get("paid").asBoolean());
        assertEquals("13.37", owner.call("GET", list, "", 200).get(0).get("amount").toString());
        assertEquals(50, owner.call("GET", trip, "", 200).get("actualCost").asInt());
        owner.call("DELETE", path, "", 204);
        assertEquals(0, owner.call("GET", list, "", 200).size());
        owner.call("POST", list, expense, 200);
        owner.call("DELETE", trip, "", 204);
    }

    @Test void recoveryIsSingleUseAndCredentialChangesRevokeSessions() throws Exception {
        var owner = new Traveler();
        owner.signUp();
        var fresh = new Traveler();
        fresh.call("POST", "/auth/login", owner.credentials, 200);
        owner.call("POST", "/auth/recovery-code", "{}", 400);
        var code = owner.call("POST", "/auth/recovery-code", owner.credentials, 200).get("code").asString();
        String reset = owner.credentials.replace("}", ",\"newPassword\":\"new-pass-123\",\"recoveryCode\":\"" + code + "\"}");
        var anon = new Traveler();
        anon.call("POST", "/auth/reset", reset.replace(code, "invalid"), 400);
        anon.call("POST", "/auth/reset", reset, 204);
        anon.call("POST", "/auth/reset", reset, 400);
        fresh.call("GET", "/auth/me", "", 401);
        owner.call("GET", "/auth/me", "", 401);
        var next = owner.credentials.replace("sample-only-123", "new-pass-123");
        anon.call("POST", "/auth/login", owner.credentials, 401);
        anon.call("POST", "/auth/login", next, 200);
        anon.call("POST", "/auth/password", next.replace("}", ",\"newPassword\":\"third-pass-123\"}"), 204);
        anon.call("GET", "/auth/me", "", 401);
        var last = next.replace("new-pass-123", "third-pass-123");
        anon.call("POST", "/auth/login", last, 200);
        anon.call("POST", "/auth/delete", next, 400);
        anon.call("POST", "/auth/delete", last, 204);
        anon.call("GET", "/auth/me", "", 401);
        anon.call("POST", "/auth/login", last, 401);
    }

    @Test void staleBudgetsAndReversedTimesAreRejected() throws Exception {
        var owner = new Traveler();
        owner.signUp();
        String data = """
            {"title":"Japan","destination":"Tokyo","startDate":"2027-03-12","endDate":"2027-03-19"}
            """;
        String trip = "/trips/" + owner.call("POST", "/trips/user/" + owner.id, data, 200).get("id").asLong();
        String budget = "{\"version\":0,\"estimatedBudget\":25}";
        assertEquals(1, owner.call("PUT", trip + "/budget", budget, 200).get("version").asInt());
        owner.call("PUT", trip + "/budget", budget.replace("25", "99"), 409);
        String activity = """
            {"name":"Lunch","activityDate":"2027-03-13","startTime":"12:00","endTime":"11:00"}
            """;
        owner.call("POST", trip + "/activities", activity, 400);
        owner.call("POST", trip + "/activities", activity.replace("11:00", "13:00"), 200);
        assertEquals("13:00", owner.call("GET", trip + "/activities", "", 200).get(0).get("endTime").asString());
    }
}
