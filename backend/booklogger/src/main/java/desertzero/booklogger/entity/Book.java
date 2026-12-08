package desertzero.booklogger.entity;

import jakarta.persistence.*;

@MappedSuperclass
public abstract class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String author;

    @Column
    private String coverUrl;

    @Column
    private String coverPublicId;

    @Column(nullable = false)
    private boolean reading;

    public Book(User user, String name, String author, String coverUrl, String coverPublicId, boolean reading) {
        this.user = user;
        this.name = name;
        this.author = author;
        this.coverUrl = coverUrl;
        this.coverPublicId = coverPublicId;
        this.reading = reading;
    }

    public Long getBookId() {
        return bookId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public String getCoverUrl() {
        return coverUrl;
    }

    public void setCoverUrl(String coverUrl) {
        this.coverUrl = coverUrl;
    }

    public String getCoverPublicId() {
        return coverPublicId;
    }

    public void setCoverPublicId(String coverPublicId) {
        this.coverPublicId = coverPublicId;
    }

    public boolean isReading() {
        return reading;
    }

    public void setReading(boolean reading) {
        this.reading = reading;
    }
}
