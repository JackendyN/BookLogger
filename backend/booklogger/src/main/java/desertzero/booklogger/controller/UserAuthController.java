package desertzero.booklogger.controller;

import desertzero.booklogger.config.AuthRequest;
import desertzero.booklogger.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class UserAuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contextRepository;

    public UserAuthController(
        UserService userService,
        AuthenticationManager authenticationManager,
        SecurityContextRepository contextRepository
    ) {
        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.contextRepository = contextRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody AuthRequest request) {
        try {
            userService.register(
                request.username(),
                request.password()
            );
            return ResponseEntity.ok("Your account has been created. Please log in with the credentials you have just created.");

        } catch(IllegalArgumentException e) {
            return ResponseEntity.badRequest().body((e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
        @RequestBody AuthRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse) {

        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.username(),
                request.password()
            )
        );


        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(
            context,
            httpRequest,
            httpResponse
        );

        return ResponseEntity.ok("You are now logged in!");
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null ||
            !authentication.isAuthenticated() ||
            authentication instanceof AnonymousAuthenticationToken) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .build();
        }
        return ResponseEntity.ok(authentication.getName());
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<String> handleBadCredentials(
        BadCredentialsException exception
    ) {
        return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body("Invalid username or password");
    }

    @GetMapping("/csrf")
    public ResponseEntity<String> csrf(
        org.springframework.security.web.csrf.CsrfToken token) {
        token.getToken();
        return ResponseEntity.ok(token.getToken());
    }

}
