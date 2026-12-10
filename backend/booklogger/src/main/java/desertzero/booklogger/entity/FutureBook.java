package desertzero.booklogger.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "future_book")
public class FutureBook extends Book {

    @Column(nullable = false)
    private String obtaining;

    @Column
    private String location;

    protected FutureBook() {}

    public FutureBook(User user, String name, String author, String coverUrl, String coverPublicId, String obtaining, String location) {
        super(user, name, author, coverUrl, coverPublicId);
        this.obtaining = obtaining;
        this.location = location;
    }

    public String getObtaining() {
        return obtaining;
    }

    public void setObtaining(String obtaining) {
        this.obtaining = obtaining;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
