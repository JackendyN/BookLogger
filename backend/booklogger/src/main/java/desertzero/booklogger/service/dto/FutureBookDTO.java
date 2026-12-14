package desertzero.booklogger.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;

public record FutureBookDTO(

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

    @NotNull
    String obtaining,

    @NotNull
    String location
) implements BookDTO {
}
