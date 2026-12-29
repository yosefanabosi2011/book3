package com.bookshare.api.security;

import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.UserRepository;
import java.io.IOException;
import java.util.Collections;
import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class AuthFilter extends OncePerRequestFilter {
    private final JwtService jwt;
    private final UserRepository users;

    public AuthFilter(JwtService jwt, UserRepository users) {
        this.jwt = jwt;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            java.util.Map<String, Object> claims = jwt.verify(token, "access");
            if (claims != null) {
                Long id = jwt.userId(claims);
                if (id != null) {
                    UserEntity user = users.findById(id).orElse(null);
                    if (user != null && !user.banned) {
                        SimpleGrantedAuthority authority = new SimpleGrantedAuthority(
                                user.isAdmin() ? "ROLE_ADMIN" : "ROLE_USER");
                        SecurityContextHolder.getContext().setAuthentication(
                                new UsernamePasswordAuthenticationToken(user.id, null, Collections.singleton(authority)));
                    }
                }
            }
        }
        chain.doFilter(req, res);
    }
}
