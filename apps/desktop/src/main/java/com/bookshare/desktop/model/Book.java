package com.bookshare.desktop.model;

public class Book {
    private final String title;
    private final String grade;
    private final String school;
    private final String town;
    private final String editionYear;
    private final String condition;
    private final String status; // AVAILABLE, RESERVED, TAKEN
    private final boolean bundle;
    private final String includedBooks;

    public Book(String title, String grade, String school, String town,
                String editionYear, String condition, String status,
                boolean bundle, String includedBooks) {
        this.title = title;
        this.grade = grade;
        this.school = school;
        this.town = town;
        this.editionYear = editionYear;
        this.condition = condition;
        this.status = status;
        this.bundle = bundle;
        this.includedBooks = includedBooks;
    }

    public String getTitle() { return title; }
    public String getGrade() { return grade; }
    public String getSchool() { return school; }
    public String getTown() { return town; }
    public String getEditionYear() { return editionYear; }
    public String getCondition() { return condition; }
    public String getStatus() { return status; }
    public boolean isBundle() { return bundle; }
    public String getIncludedBooks() { return includedBooks; }
}
