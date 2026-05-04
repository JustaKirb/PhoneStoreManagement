package com.store.controller;

import com.store.dto.ResponseDTO;
import com.store.model.User;
import com.store.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseDTO<?> login(@RequestBody User loginUser) {
        Optional<User> userOpt = userRepository.findByPhoneNumber(loginUser.getPhoneNumber());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPassword().equals(loginUser.getPassword())) {
                // In a real app we would return a JWT token, here we return user data
                user.setPassword(null);
                return ResponseDTO.success("Login successful", user);
            }
        }
        return ResponseDTO.error("Invalid phone number or password");
    }

    @PostMapping("/register")
    public ResponseDTO<?> register(@RequestBody User newUser) {
        if (userRepository.findByPhoneNumber(newUser.getPhoneNumber()).isPresent()) {
            return ResponseDTO.error("Phone number already registered.");
        }
        newUser.setRole("CUSTOMER"); // default
        userRepository.save(newUser);
        newUser.setPassword(null);
        return ResponseDTO.success("Registration successful", newUser);
    }
}
