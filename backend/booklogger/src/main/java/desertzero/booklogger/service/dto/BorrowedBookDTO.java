package desertzero.booklogger.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record BorrowedBookDTO(

    @NotNull
    @JsonProperty("book-id")
    Long bookId,

    @NotNull
    @JsonProperty("book-name")
    String name,

    @NotNull
    @JsonProperty("author-name")
    String author,

    @JsonProperty("cover")
    String coverUrl,

    @JsonProperty("cover-public-id")
    String coverPublicId,
    boolean reading,

    @NotNull
    String obtained,

    @NotNull
    @JsonProperty("date-borrowed")
    LocalDate dateBorrowed,

    @JsonProperty("date-returned")
    LocalDate dateReturned,

    @JsonProperty("date-due")
    LocalDate dueDate,

    boolean returned,

    @JsonProperty("borrowed-from")
    String borrowedFrom
) implements BookDTO {
}
