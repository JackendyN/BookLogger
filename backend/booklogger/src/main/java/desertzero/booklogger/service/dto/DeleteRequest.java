package desertzero.booklogger.service.dto;

import jakarta.validation.constraints.NotNull;

public record DeleteRequest(
    @NotNull
    Long bookId,
    @NotNull
    String type
) {
}
