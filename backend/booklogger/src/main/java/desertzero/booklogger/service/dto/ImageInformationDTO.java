package desertzero.booklogger.service.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record ImageInformationDTO(
    String url,
    @JsonProperty("cover-public-id")
    String publicId
) { }
