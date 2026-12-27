package com.vacaciones.vacaciones_api.controller;

import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(org.springframework.dao.OptimisticLockingFailureException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Map<String, String> stale() {
        return Map.of("message", "This record changed elsewhere. Reload before editing again.");
    }

    @ExceptionHandler(Requests.Invalid.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> invalid(Requests.Invalid problem) {
        return Map.of("message", problem.getMessage());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, String> malformed() {
        return Map.of("message", "Check the request format, dates and numeric values.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Map<String, String> conflict() {
        return Map.of("message", "The change conflicts with stored data.");
    }
}
