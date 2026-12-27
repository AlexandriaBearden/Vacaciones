package com.vacaciones.vacaciones_api;

import com.vacaciones.vacaciones_api.repository.UserRepository;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

final class SessionCheck extends OncePerRequestFilter {
    private final UserRepository users;
    SessionCheck(UserRepository users) { this.users = users; }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        var session = request.getSession(false);
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (session != null && auth != null &&
                !(auth instanceof org.springframework.security.authentication.AnonymousAuthenticationToken)) {
            boolean current = users.findByUsername(auth.getName())
                    .filter(u -> u.getId().equals(session.getAttribute("owner"))
                            && Long.valueOf(u.getCredentialRevision()).equals(session.getAttribute("revision")))
                    .isPresent();
            if (!current) {
                SecurityContextHolder.clearContext();
                session.invalidate();
                if ("/api/auth/csrf".equals(request.getServletPath())) {
                    chain.doFilter(request, response);
                    return;
                }
                response.setStatus(401);
                return;
            }
        }
        chain.doFilter(request, response);
    }
}
