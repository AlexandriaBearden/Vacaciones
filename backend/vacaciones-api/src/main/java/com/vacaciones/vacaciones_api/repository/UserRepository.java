package com.vacaciones.vacaciones_api.repository;

import com.vacaciones.vacaciones_api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    java.util.Optional<User> findByIdAndUsername(Long id, String username);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    java.util.Optional<User> findLockedByUsername(String username);
}
