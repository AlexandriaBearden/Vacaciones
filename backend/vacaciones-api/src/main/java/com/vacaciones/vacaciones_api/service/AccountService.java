package com.vacaciones.vacaciones_api.service;

import com.vacaciones.vacaciones_api.model.User;
import com.vacaciones.vacaciones_api.repository.TripRepository;
import com.vacaciones.vacaciones_api.repository.UserRepository;
import java.security.SecureRandom;
import java.util.Base64;
import java.nio.charset.StandardCharsets;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AccountService {
    private final UserRepository users;
    private final TripRepository trips;
    private final BCryptPasswordEncoder encoder;
    private final SecureRandom random = new SecureRandom();

    public AccountService(UserRepository users, TripRepository trips, BCryptPasswordEncoder encoder) {
        this.users = users;
        this.trips = trips;
        this.encoder = encoder;
    }

    public static class Invalid extends RuntimeException {
        public Invalid(String message) { super(message); }
    }

    private User verify(String username, String secret, boolean recovery) {
        var user = users.findLockedByUsername(username).orElse(null);
        String hash = user == null ? null : recovery ? user.getRecoveryHash() : user.getPassword();
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length > 72 ||
                hash == null || !encoder.matches(secret, hash))
            throw new Invalid(recovery ? "Invalid username or recovery code." : "Check your current password.");
        return user;
    }

    public String generate(String username, String password) {
        var user = verify(username, password, false);
        byte[] bytes = new byte[24];
        random.nextBytes(bytes);
        String code = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        user.setRecoveryHash(encoder.encode(code));
        return code;
    }

    public void change(String username, String secret, String replacement, boolean recovery) {
        var user = verify(username, secret, recovery);
        if (replacement == null || replacement.isBlank() || replacement.length() < 8 ||
                replacement.getBytes(StandardCharsets.UTF_8).length > 72)
            throw new Invalid("Use at least 8 characters and no more than 72 bytes.");
        user.rotatePassword(encoder.encode(replacement));
    }

    public void delete(String username, String password) {
        var user = verify(username, password, false);
        trips.deleteAll(trips.findByUser(user));
        trips.flush();
        users.delete(user);
    }
}
