package desertzero.booklogger.controller;

import desertzero.booklogger.service.BookService;
import desertzero.booklogger.service.dto.*;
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

    @PostMapping("/borrowed")
    public ResponseEntity<String> addBorrowedBook(@Valid @RequestBody BorrowedBookDTO dto) {
        bookService.addBorrowedBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }

    @PostMapping("/borrowed/all")
    public ResponseEntity<String> addBorrowedBooks(@Valid @RequestBody List<BorrowedBookDTO> dtos) {
        bookService.addBorrowedBooks(dtos);
        return ResponseEntity.ok("Books added to system.");
    }

    @PostMapping("/bought")
    public ResponseEntity<String> addBoughtBook(@Valid @RequestBody BoughtBookDTO dto) {
        bookService.addBoughtBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }

    @PostMapping("/bought/all")
    public ResponseEntity<String> addBoughtBooks(@Valid @RequestBody List<BoughtBookDTO> dtos) {
        bookService.addBoughtBooks(dtos);
        return ResponseEntity.ok("Books added to system.");
    }

    @PostMapping("/future")
    public ResponseEntity<String> addFutureBook(@Valid @RequestBody FutureBookDTO dto) {
        bookService.addFutureBook(dto);
        return ResponseEntity.ok("Book added to system.");
    }

    @PostMapping("/future/all")
    public ResponseEntity<String> addFutureBooks(@Valid @RequestBody List<FutureBookDTO> dtos) {
        bookService.addFutureBooks(dtos);
        return ResponseEntity.ok("Book added to system.");
    }

    @GetMapping("/current")
    public ResponseEntity<List<BookDTO>> getCurrentBooks() {
        List<BookDTO> books = bookService.getCurrentBooks();
        return ResponseEntity.ok(books);
    }

    @PostMapping("/borrowed/id")
    public ResponseEntity<?> getBorrowedBookById(@RequestBody Long id) {
        try {
            BorrowedBookDTO dto = bookService.getBorrowedBookById(id);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/bought/id")
    public ResponseEntity<?> getBoughtBookById(@RequestBody Long id) {
        try {
            BoughtBookDTO dto = bookService.getBoughtBookById(id);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/future")
    public ResponseEntity<List<FutureBookDTO>> getFutureBooks() {
        List<FutureBookDTO> books = bookService.getFutureBooks();
        return ResponseEntity.ok(books);
    }

    @PostMapping("/future/id")
    public ResponseEntity<?> getFutureBookById(@RequestBody Long id) {
        try {
            FutureBookDTO dto = bookService.getFutureBookById(id);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/borrowed")
    public ResponseEntity<?> updateBorrowedBook(@Valid @RequestBody BorrowedBookDTO updatedBookDto){
        try {
            bookService.updateBorrowedBook(updatedBookDto);
            return ResponseEntity.ok(updatedBookDto.name() + " was updated.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/bought")
    public ResponseEntity<?> updateBoughtBook(@Valid @RequestBody BoughtBookDTO updatedBookDto){
        try {
            bookService.updateBoughtBook(updatedBookDto);
            return ResponseEntity.ok(updatedBookDto.name() + " was updated.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/future")
    public ResponseEntity<?> updateFutureBook(@Valid @RequestBody FutureBookDTO updatedBookDto){
        try {
            bookService.updateFutureBook(updatedBookDto);
            return ResponseEntity.ok(updatedBookDto.name() + " was updated.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/delete")
    public ResponseEntity<?> deleteBook(@Valid @RequestBody DeleteRequest deleteRequest) {
        try {
            bookService.deleteBook(deleteRequest);
            return ResponseEntity.ok("Book was deleted.");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/borrowed/all")
    public ResponseEntity<String> replaceBorrowedBooks(@Valid @RequestBody List<BorrowedBookDTO> dtos) {
        bookService.replaceBorrowedBooks(dtos);
        return ResponseEntity.ok("All books in book log were replaced.");
    }

    @PutMapping("/bought/all")
    public ResponseEntity<String> replaceBoughtBooks(@Valid @RequestBody List<BoughtBookDTO> dtos) {
        bookService.replaceBoughtBooks(dtos);
        return ResponseEntity.ok("All books in the book log were replaced.");
    }

    @PutMapping("/future/all")
    public ResponseEntity<String> replaceFutureBooks(@Valid @RequestBody List<FutureBookDTO> dtos) {
        bookService.replaceFutureBooks(dtos);
        return ResponseEntity.ok("All books in wishlist were replaced.");
    }

}
