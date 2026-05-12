package com.schoolastic.backend.service;

import com.schoolastic.backend.model.User;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {
    private final List<User> users = new ArrayList<>();

    public UserService() {
        // 1 Teacher account
        users.add(new User("1", "teacher", "password123", "TEACHER", "Mrs. Smith"));
        // 3 Student accounts
        users.add(new User("2", "student1", "password123", "STUDENT", "Alice Johnson"));
        users.add(new User("3", "student2", "password123", "STUDENT", "Bob Brown"));
        users.add(new User("4", "student3", "password123", "STUDENT", "Charlie Davis"));
    }

    public Optional<User> login(String username, String password) {
        return users.stream()
                .filter(u -> u.getUsername().equals(username) && u.getPassword().equals(password))
                .findFirst();
    }

    public List<User> getAllStudents() {
        return users.stream()
                .filter(u -> u.getRole().equals("STUDENT"))
                .toList();
    }

    public Optional<User> getUserById(String id) {
        return users.stream()
                .filter(u -> u.getId().equals(id))
                .findFirst();
    }
}
