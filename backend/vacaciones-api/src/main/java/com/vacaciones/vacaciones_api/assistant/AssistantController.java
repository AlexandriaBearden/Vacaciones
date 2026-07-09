package com.vacaciones.vacaciones_api.assistant;

import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/assistant")
@CrossOrigin(origins = "http://localhost:4200")
public class AssistantController {

    private final AssistantService assistantService;

    public AssistantController(AssistantService assistantService) {
        this.assistantService = assistantService;
    }

    @PostMapping("/trip-insights")
    public AssistantResponse getTripInsights(@RequestBody AssistantRequest request) {
        return assistantService.generateTripInsights(request);
    }
}
