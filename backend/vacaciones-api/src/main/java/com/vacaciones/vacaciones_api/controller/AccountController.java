package com.vacaciones.vacaciones_api.controller;

import com.vacaciones.vacaciones_api.service.AccountService;
import java.security.Principal;
import jakarta.servlet.http.HttpSession;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AccountController {
    private final AccountService accounts;
    public AccountController(AccountService accounts) { this.accounts = accounts; }
    public record Input(String username, String password, String newPassword, String recoveryCode) {}

    @PostMapping("/recovery-code")
    public Map<String,String> generate(Principal caller, @RequestBody Input input) {
        return Map.of("code", accounts.generate(caller.getName(), input.password()));
    }

    @PostMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void change(HttpSession session, Principal caller, @RequestBody Input input) {
        accounts.change(caller.getName(), input.password(), input.newPassword(), false);
        session.invalidate();
    }

    @PostMapping("/reset")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reset(@RequestBody Input input) {
        accounts.change(input.username(), input.recoveryCode(), input.newPassword(), true);
    }

    @PostMapping("/delete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(HttpSession session, Principal caller, @RequestBody Input input) {
        accounts.delete(caller.getName(), input.password());
        session.invalidate();
    }

    @ExceptionHandler(AccountService.Invalid.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String,String> invalid(AccountService.Invalid error) {
        return Map.of("message", error.getMessage());
    }
}
