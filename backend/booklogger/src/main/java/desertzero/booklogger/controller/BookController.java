package desertzero.booklogger.controller;

import desertzero.booklogger.service.BookService;
import desertzero.booklogger.service.dto.BookDTO;
import desertzero.booklogger.service.dto.BorrowedBookDTO;
import desertzero.booklogger.service.dto.BoughtBookDTO;
import desertzero.booklogger.service.dto.FutureBookDTO;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/book")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @PostMapping("/add/borrowed")
    public ResponseEntity<String> addBorrowedBook(@Valid @RequestBody BorrowedBookDTO dto) {
        bookService.addBorrowedBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }

    @PostMapping("/add/bought")
    public ResponseEntity<String> addBoughtBook(@Valid @RequestBody BoughtBookDTO dto) {
        bookService.addBoughtBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }

    @PostMapping("/add/future")
    public ResponseEntity<String> addFutureBook(@Valid @RequestBody FutureBookDTO dto) {
        bookService.addFutureBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }

    @GetMapping("/get/current")
    public ResponseEntity<List<BookDTO>> getCurrentBooks() {
        List<BookDTO> books = bookService.getCurrentBooks();
        return ResponseEntity.ok(books);
    }

    @GetMapping("/get/future")
    public ResponseEntity<List<FutureBookDTO>> getFutureBooks() {
        List<FutureBookDTO> books = bookService.getFutureBooks();
        return ResponseEntity.ok(books);
    }

}
