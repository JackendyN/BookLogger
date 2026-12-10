package desertzero.booklogger.controller;

import desertzero.booklogger.service.CoverService;
import desertzero.booklogger.service.dto.ImageInformationDTO;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/covers")
public class BookCoverController {

    private final CoverService coverService;

    public BookCoverController(CoverService coverService) {
        this.coverService = coverService;
    }

    @PostMapping("/upload")
    public ResponseEntity<ImageInformationDTO> uploadCover(@RequestParam("file") MultipartFile file)
        throws IOException {
        ImageInformationDTO info = coverService.uploadCover(file);
        return ResponseEntity.ok(info);
    }

    @PostMapping("/delete")
    public ResponseEntity<?> deleteCover(@RequestBody String publicId) throws IOException {
        coverService.deleteCover(publicId);
        return ResponseEntity.ok("Cover deleted.");
    }

}
