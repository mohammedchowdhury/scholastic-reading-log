package com.schoolastic.backend.model;

import java.time.LocalDate;

public class Assignment {
    private String id;
    private String bookId;
    private String studentId;
    private LocalDate dueDate;
    private String status; // ASSIGNED, IN_PROGRESS, COMPLETED
    private int secondsRead;

    public Assignment() {}

    public Assignment(String id, String bookId, String studentId, LocalDate dueDate, String status, int secondsRead) {
        this.id = id;
        this.bookId = bookId;
        this.studentId = studentId;
        this.dueDate = dueDate;
        this.status = status;
        this.secondsRead = secondsRead;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getBookId() { return bookId; }
    public void setBookId(String bookId) { this.bookId = bookId; }

    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getSecondsRead() { return secondsRead; }
    public void setSecondsRead(int secondsRead) { this.secondsRead = secondsRead; }
}
