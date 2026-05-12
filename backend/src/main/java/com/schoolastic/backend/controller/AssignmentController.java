package com.schoolastic.backend.controller;

import com.schoolastic.backend.model.Assignment;
import com.schoolastic.backend.model.Book;
import com.schoolastic.backend.service.AssignmentService;
import com.schoolastic.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    @Autowired
    private AssignmentService assignmentService;

    @Autowired
    private UserService userService;

    @GetMapping("/books")
    public ResponseEntity<List<Book>> getBooks() {
        return ResponseEntity.ok(assignmentService.getAllBooks());
    }

    @PostMapping("/books")
    public ResponseEntity<Book> addBook(@RequestBody CreateBookRequest request) {
        Book book = assignmentService.addBook(request.getTitle(), request.getAuthor());
        return ResponseEntity.ok(book);
    }

    @PostMapping("/create")
    public ResponseEntity<?> createAssignment(@RequestBody CreateAssignmentRequest request) {
        try {
            Assignment assignment = assignmentService.createAssignment(
                    request.getStudentId(),
                    request.getBookId(),
                    LocalDate.parse(request.getDueDate())
            );
            return ResponseEntity.ok(assignment);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<Assignment>> getStudentAssignments(@PathVariable String studentId) {
        return ResponseEntity.ok(assignmentService.getAssignmentsByStudent(studentId));
    }

    @GetMapping("/all")
    public ResponseEntity<List<Assignment>> getAllAssignments() {
        return ResponseEntity.ok(assignmentService.getAllAssignments());
    }

    @PostMapping("/update-seconds")
    public ResponseEntity<?> updateSeconds(@RequestBody UpdateSecondsRequest request) {
        assignmentService.updateSeconds(request.getAssignmentId(), request.getSeconds());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/complete/{assignmentId}")
    public ResponseEntity<?> completeAssignment(@PathVariable String assignmentId) {
        assignmentService.completeAssignment(assignmentId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{assignmentId}")
    public ResponseEntity<?> deleteAssignment(@PathVariable String assignmentId) {
        assignmentService.deleteAssignment(assignmentId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/students")
    public ResponseEntity<?> getStudents() {
        return ResponseEntity.ok(userService.getAllStudents());
    }

    public static class CreateBookRequest {
        private String title;
        private String author;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getAuthor() { return author; }
        public void setAuthor(String author) { this.author = author; }
    }

    public static class CreateAssignmentRequest {
        private String studentId;
        private String bookId;
        private String dueDate;

        public String getStudentId() { return studentId; }
        public void setStudentId(String studentId) { this.studentId = studentId; }
        public String getBookId() { return bookId; }
        public void setBookId(String bookId) { this.bookId = bookId; }
        public String getDueDate() { return dueDate; }
        public void setDueDate(String dueDate) { this.dueDate = dueDate; }
    }

    public static class UpdateSecondsRequest {
        private String assignmentId;
        private int seconds;

        public String getAssignmentId() { return assignmentId; }
        public void setAssignmentId(String assignmentId) { this.assignmentId = assignmentId; }
        public int getSeconds() { return seconds; }
        public void setSeconds(int seconds) { this.seconds = seconds; }
    }
}
