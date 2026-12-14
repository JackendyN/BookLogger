package desertzero.booklogger.service.dto;

public interface BookDTO {
    Long bookId();
    String name();
    String author();
    String coverUrl();
    String coverPublicId();
}
