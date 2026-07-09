package com.vacaciones.vacaciones_api.assistant;

import java.util.List;

public class AssistantResponse {

    public String summary;
    public List<String> recommendations;

    public AssistantResponse() {}

    public AssistantResponse(String summary, List<String> recommendations) {
        this.summary = summary;
        this.recommendations = recommendations;
    }
}
