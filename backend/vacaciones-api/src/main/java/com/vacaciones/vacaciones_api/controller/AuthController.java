package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.model.User;
import com.vacaciones.vacaciones_api.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;

    private final AuthenticationManager manager;
    private final BCryptPasswordEncoder passwords;
    private final HttpSessionSecurityContextRepository sessions;

    public AuthController(UserRepository userRepository, AuthenticationManager manager,
                          BCryptPasswordEncoder passwords, HttpSessionSecurityContextRepository sessions) {
        this.userRepository = userRepository;
        this.manager = manager;
        this.passwords = passwords;
        this.sessions = sessions;
    }

    @GetMapping("/csrf")
    public Map<String,String> csrf(CsrfToken token) {
        return Map.of("token", token.getToken());
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Principal caller) {
        return userRepository.findByUsername(caller.getName())
            .map(user -> ResponseEntity.ok(buildUserResponse(user)))
            .orElse(ResponseEntity.status(401).build());
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Requests.Registration input) {
        User user = input.create();
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            return ResponseEntity.status(409).body(Map.of("message", "Username already in use."));
        }
        user.setPassword(passwords.encode(input.password()));
        User saved = userRepository.save(user);

        return ResponseEntity.ok(buildUserResponse(saved));
    }

    public record Credentials(String username, String password) {}

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Credentials credentials, HttpServletRequest request,
                                   HttpServletResponse response) {
        if (credentials.username() == null || credentials.password() == null || credentials.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new Requests.Invalid("Username and password are required.");
        }
        try {
            var account = userRepository.findByUsername(credentials.username());
            var auth = manager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(
                credentials.username(), credentials.password()));
            // Replace the anonymous session and its CSRF token at the authentication boundary.
            var previous = request.getSession(false);
            if (previous != null) previous.invalidate();
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            SecurityContextHolder.setContext(context);
            var user = account.orElseThrow();
            request.getSession().setAttribute("owner", user.getId());
            request.getSession().setAttribute("revision", user.getCredentialRevision());
            sessions.saveContext(context, request, response);
            return me(auth);
        } catch (AuthenticationException ex) {
            return ResponseEntity.status(401).body(Map.of("message", "Incorrect username or password."));
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUserProfile(Principal caller, @PathVariable Long id, @RequestBody Requests.Profile input) {
        return userRepository.findByIdAndUsername(id, caller.getName())
                .map(existing -> {
                    input.apply(existing);

                    User saved = userRepository.save(existing);

                    return ResponseEntity.ok(buildUserResponse(saved));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> buildUserResponse(User user) {
        Map<String, Object> response = new HashMap<>();

        response.put("version", user.getVersion());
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
