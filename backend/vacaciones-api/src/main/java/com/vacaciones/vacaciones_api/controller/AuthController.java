package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.User;
import com.vacaciones.vacaciones_api.repository.UserRepository;
import org.apache.coyote.Response;
import org.mindrot.jbcrypt.BCrypt;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
             origins = "http://localhost:4200",
             methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (user.getUsername() == null || user.getUsername().isBlank()
        || user.getPassword() == null || user.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body("Error: Username and Password are required");
        }

        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Username already in use.");
        }

        user.setPassword(BCrypt.hashpw(user.getPassword(), BCrypt.gensalt()));
        User saved = userRepository.save(user);

        return ResponseEntity.ok(buildUserResponse(saved));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        return userRepository.findByUsername(user.getUsername())
                .map(existing -> {
                    if (BCrypt.checkpw(user.getPassword(), existing.getPassword())) {
                        return ResponseEntity.ok(buildUserResponse(existing));
                    } else {
                        return ResponseEntity.status(401).body("Error: Incorrect username or password.");
                    }
                })
                .orElse(ResponseEntity.status(401).body("Error: Incorrect username or password."));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUserProfile(@PathVariable Long id, @RequestBody User updatedUser) {
        return userRepository.findById(id)
                .map(existing -> {
                    existing.setFirstName(updatedUser.getFirstName());
                    existing.setHomeCity(updatedUser.getHomeCity());
                    existing.setHomeState(updatedUser.getHomeState());
                    existing.setPreferredCurrency(updatedUser.getPreferredCurrency());
                    existing.setPreferredTemperatureUnit(updatedUser.getPreferredTemperatureUnit());
                    existing.setTravelStyle(updatedUser.getTravelStyle());

                    User saved = userRepository.save(existing);

                    return ResponseEntity.ok(buildUserResponse(saved));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> buildUserResponse(User user) {
        Map<String, Object> response = new HashMap<>();

        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("firstName", user.getFirstName());
        response.put("homeCity", user.getHomeCity());
        response.put("homeState", user.getHomeState());
        response.put("preferredCurrency", user.getPreferredCurrency());
        response.put("preferredTemperatureUnit", user.getPreferredTemperatureUnit());
        response.put("travelStyle", user.getTravelStyle());

        return response;
    }

}
