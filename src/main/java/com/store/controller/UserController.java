package com.store.controller;

import com.store.dto.ResponseDTO;
import com.store.model.User;
import com.store.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;


@RestController
@RequestMapping("/api/users")
public class UserController {
    
    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseDTO<List<User>> getAllUsers() {
        // In a real application, remove passwords before sending
        List<User> users = userRepository.findAll();
        users.forEach(u -> u.setPassword(null));
        return ResponseDTO.success("Success", users);
    }
    
    @DeleteMapping("/{id}")
    public ResponseDTO<?> deleteUser(@PathVariable int id) {
        Optional<User>  userOpt = userRepository.findById(id);

        User user = userOpt.get();

        if ("ADMIN".equals(user.getRole())) {
            return ResponseDTO.error("Cannot delete an ADMIN account!");
        }

        userRepository.deleteById(id);
        return ResponseDTO.success("User deleted", null);
    }
}
