package desertzero.booklogger.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "bought_book")
public class BoughtBook extends Book {

    @Column(nullable = false)
    private final String obtained = "bought";

    @Column(nullable = false)
    private LocalDate dateBought;

    @Column
    private String boughtFrom;

    public BoughtBook(User user, String name, String author, String coverUrl, String coverPublicId, boolean reading, LocalDate dateBought, String boughtFrom) {
        super(user, name, author, coverUrl, coverPublicId, reading);
        this.dateBought = dateBought;
        this.boughtFrom = boughtFrom;
    }

    public String getObtained() {
        return obtained;
    }

    public LocalDate getDateBought() {
        return dateBought;
    }

    public void setDateBought(LocalDate dateBought) {
        this.dateBought = dateBought;
    }

    public String getBoughtFrom() {
        return boughtFrom;
    }

    public void setBoughtFrom(String boughtFrom) {
        this.boughtFrom = boughtFrom;
    }
}
