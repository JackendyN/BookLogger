package desertzero.booklogger.controller;

import desertzero.booklogger.service.BookService;
import desertzero.booklogger.service.dto.BorrowedBookDTO;
import desertzero.booklogger.service.dto.BoughtBookDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/book")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @PostMapping("/add/borrowed")
    public ResponseEntity<?> addBorrowedBook(@Valid @RequestBody BorrowedBookDTO dto) {
        bookService.addBorrowedBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }

    @PostMapping("/add/bought")
    public ResponseEntity<?> addBoughtBook(@Valid @RequestBody BoughtBookDTO dto) {
        bookService.addBoughtBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }
}
