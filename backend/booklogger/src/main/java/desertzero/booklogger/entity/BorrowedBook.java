package desertzero.booklogger.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "borrowed_book")
public class BorrowedBook extends Book {

    @Column(nullable = false)
    private boolean reading;

    @Column(nullable = false)
    private final String obtained = "borrowed";

    @Column(nullable = false)
    private LocalDate dateBorrowed;

    @Column
    private LocalDate dateReturned;

    @Column
    private LocalDate dueDate;

    @Column
    private boolean returned;

    @Column
    private String borrowedFrom;

    protected BorrowedBook() {}

    public BorrowedBook(User user, String name, String author, String coverUrl, String coverPublicId, boolean reading, LocalDate dateBorrowed, LocalDate dateReturned, LocalDate dueDate, boolean returned, String borrowedFrom) {
        super(user, name, author, coverUrl, coverPublicId);
        this.reading = reading;
        this.dateBorrowed = dateBorrowed;
        this.dateReturned = dateReturned;
        this.dueDate = dueDate;
        this.returned = returned;
        this.borrowedFrom = borrowedFrom;
    }

    public boolean isReading() {
        return reading;
    }

    public void setReading(boolean reading) {
        this.reading = reading;
    }

    public LocalDate getDateBorrowed() {
        return dateBorrowed;
    }

    public void setDateBorrowed(LocalDate dateBorrowed) {
        this.dateBorrowed = dateBorrowed;
    }

    public LocalDate getDateReturned() {
        return dateReturned;
    }

    public void setDateReturned(LocalDate dateReturned) {
        this.dateReturned = dateReturned;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public boolean isReturned() {
        return returned;
    }

    public void setReturned(boolean returned) {
        this.returned = returned;
    }

    public String getBorrowedFrom() {
        return borrowedFrom;
    }

    public void setBorrowedFrom(String borrowedFrom) {
        this.borrowedFrom = borrowedFrom;
    }

    public String getObtained() {
        return obtained;
    }
}
