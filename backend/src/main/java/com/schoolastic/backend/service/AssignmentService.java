package com.schoolastic.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.schoolastic.backend.model.Assignment;
import com.schoolastic.backend.model.Book;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.io.File;
import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AssignmentService {
    private List<Book> books = new ArrayList<>();
    private List<Assignment> assignments = new ArrayList<>();
    private final ObjectMapper objectMapper;
    private final String ASSIGNMENTS_FILE = "data/assignments.json";
    private final String BOOKS_FILE = "data/books.json";

    public AssignmentService() {
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
    }

    @PostConstruct
    public void init() {
        loadBooks();
        loadAssignments();
    }

    private void loadBooks() {
        File file = new File(BOOKS_FILE);
        if (file.exists()) {
            try {
                books = objectMapper.readValue(file, new TypeReference<List<Book>>() {});
            } catch (IOException e) {
                System.err.println("Error loading books: " + e.getMessage());
                books = new ArrayList<>();
            }
        } else {
            // Default books if file doesn't exist
            books.add(new Book("b1", "The Great Gatsby", "F. Scott Fitzgerald"));
            books.add(new Book("b2", "1984", "George Orwell"));
            books.add(new Book("b3", "To Kill a Mockingbird", "Harper Lee"));
            books.add(new Book("b4", "The Catcher in the Rye", "J.D. Salinger"));
            books.add(new Book("b5", "Brave New World", "Aldous Huxley"));
            saveBooks();
        }
    }

    private void saveBooks() {
        try {
            objectMapper.writeValue(new File(BOOKS_FILE), books);
        } catch (IOException e) {
            System.err.println("Error saving books: " + e.getMessage());
        }
    }

    private void loadAssignments() {
        File file = new File(ASSIGNMENTS_FILE);
        if (file.exists()) {
            try {
                assignments = objectMapper.readValue(file, new TypeReference<List<Assignment>>() {});
            } catch (IOException e) {
                System.err.println("Error loading assignments: " + e.getMessage());
                assignments = new ArrayList<>();
            }
        }
    }

    private void saveAssignments() {
        try {
            objectMapper.writeValue(new File(ASSIGNMENTS_FILE), assignments);
        } catch (IOException e) {
            System.err.println("Error saving assignments: " + e.getMessage());
        }
    }

    public List<Book> getAllBooks() {
        return books;
    }

    public Book addBook(String title, String author) {
        System.out.println("Adding new book: " + title + " by " + author);
        Book book = new Book(UUID.randomUUID().toString(), title, author);
        books.add(book);
        saveBooks();
        return book;
    }

    public Assignment createAssignment(String studentId, String bookId, LocalDate dueDate) {
        boolean hasActive = assignments.stream()
                .anyMatch(a -> a.getStudentId().equals(studentId) && !a.getStatus().equals("COMPLETED"));
        
        if (hasActive) {
            throw new RuntimeException("Student already has an active assignment.");
        }

        boolean alreadyCompleted = assignments.stream()
                .anyMatch(a -> a.getStudentId().equals(studentId) && a.getBookId().equals(bookId) && a.getStatus().equals("COMPLETED"));

        if (alreadyCompleted) {
            throw new RuntimeException("Student has already completed this book.");
        }

        Assignment assignment = new Assignment(
                UUID.randomUUID().toString(),
                bookId,
                studentId,
                dueDate,
                "ASSIGNED",
                0
        );
        assignments.add(assignment);
        saveAssignments();
        return assignment;
    }

    public List<Assignment> getAssignmentsByStudent(String studentId) {
        return assignments.stream()
                .filter(a -> a.getStudentId().equals(studentId))
                .collect(Collectors.toList());
    }

    public List<Assignment> getAllAssignments() {
        return new ArrayList<>(assignments);
    }

    public void updateSeconds(String assignmentId, int additionalSeconds) {
        assignments.stream()
                .filter(a -> a.getId().equals(assignmentId))
                .findFirst()
                .ifPresent(a -> {
                    a.setSecondsRead(a.getSecondsRead() + additionalSeconds);
                    a.setStatus("IN_PROGRESS");
                    saveAssignments();
                });
    }

    public void completeAssignment(String assignmentId) {
        assignments.stream()
                .filter(a -> a.getId().equals(assignmentId))
                .findFirst()
                .ifPresent(a -> {
                    if (a.getSecondsRead() > 0) {
                        a.setStatus("COMPLETED");
                        saveAssignments();
                    }
                });
    }

    public void deleteAssignment(String assignmentId) {
        assignments.removeIf(a -> a.getId().equals(assignmentId));
        saveAssignments();
    }
}
