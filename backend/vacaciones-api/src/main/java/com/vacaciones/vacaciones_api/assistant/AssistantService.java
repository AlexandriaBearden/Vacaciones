package com.vacaciones.vacaciones_api.assistant;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;

@Service
public class AssistantService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();



    public AssistantResponse generateTripInsights(AssistantRequest request) {
        String apiKey = System.getenv("OPENAI_API_KEY");

        System.out.println(apiKey == null ? "NO API KEY FOUND" : "API KEY FOUND");

        if (apiKey == null || apiKey.isBlank()) {
            return fallbackResponse();
        }

        try {
            String prompt = buildPrompt(request);

            Map<String, Object> body = Map.of(
                    "model", "gpt-4.1-mini",
                    "input", prompt
            );

            String requestBody = objectMapper.writeValueAsString(body);

            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.openai.com/v1/responses"))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + apiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    httpRequest,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                System.out.println("OpenAI error: " + response.body());
                return fallbackResponse();
            }

            return parseOpenAIResponse(response.body());

        } catch (Exception e) {
            e.printStackTrace();
            return fallbackResponse();
        }
    }

    private String buildPrompt(AssistantRequest request) {
        return """
            You are the Travel Assistant for Vacaciones, a travel planning app.

            Use the trip context below to produce:
            1 short summary sentence.
            3 concise, non-repetitive recommendations.

            Rules:
            - Do not repeat raw weather, budget, activity, or booking data unless it creates a useful insight.
            - Do not sound like a chatbot.
            - Keep each recommendation actionable.
            - Do not mention that you are AI.
            - Return ONLY valid JSON in this exact shape:
              {
                "summary": "string",
                "recommendations": ["string", "string", "string"]
              }

            Trip context:
            Destination: %s
            Dates: %s to %s
            Days until trip: %d
            Estimated budget: %s
            Total booking cost: %s
            Weather: %s, %s°%s
            Activities: %s
            Bookings: %s
            """.formatted(
                request.destination,
                request.startDate,
                request.endDate,
                request.daysUntilTrip,
                request.estimatedBudget,
                request.totalBookingCost,
                request.weatherDescription,
                request.temperature,
                request.temperatureUnit,
                request.activities,
                request.bookings
        );
    }

    private AssistantResponse parseOpenAIResponse(String responseBody) throws Exception {
        JsonNode root = objectMapper.readTree(responseBody);

        String outputText = root.path("output")
                .get(0)
                .path("content")
                .get(0)
                .path("text")
                .asText();

        JsonNode parsed = objectMapper.readTree(outputText);

        String summary = parsed.path("summary").asText("Your trip is coming together.");

        List<String> recommendations = objectMapper.convertValue(
                parsed.path("recommendations"),
                objectMapper.getTypeFactory().constructCollectionType(List.class, String.class)
        );

        return new AssistantResponse(summary, recommendations);
    }

    private AssistantResponse fallbackResponse() {
        return new AssistantResponse(
                "Your trip details are coming together.",
                List.of(
                        "Review your bookings and confirmations before departure.",
                        "Use the weather forecast to adjust your packing list.",
                        "Add activities for any open days in your itinerary."
                )
        );
    }
}