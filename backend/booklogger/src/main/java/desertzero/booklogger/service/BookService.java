package desertzero.booklogger.service;

import desertzero.booklogger.entity.Book;
import desertzero.booklogger.entity.BorrowedBook;
import desertzero.booklogger.entity.BoughtBook;
import desertzero.booklogger.entity.User;
import desertzero.booklogger.repository.BorrowedBookRepository;
import desertzero.booklogger.repository.BoughtBookRepository;
import desertzero.booklogger.repository.FutureBookRepository;
import desertzero.booklogger.repository.UserRepository;
import desertzero.booklogger.service.dto.BorrowedBookDTO;
import desertzero.booklogger.service.dto.BoughtBookDTO;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class BookService {

    private final UserRepository userRepository;
    private final BorrowedBookRepository borrowedBookRepository;
    private final BoughtBookRepository boughtBookRepository;
    private final FutureBookRepository futureBookRepository;

    public BookService(UserRepository userRepository, BorrowedBookRepository borrowedBookRepository, BoughtBookRepository boughtBookRepository, FutureBookRepository futureBookRepository) {
        this.userRepository = userRepository;
        this.borrowedBookRepository = borrowedBookRepository;
        this.boughtBookRepository = boughtBookRepository;
        this.futureBookRepository = futureBookRepository;
    }

    public User getUserLoggedIn() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        System.out.println(auth.getName());
        return userRepository.findByUsername(auth.getName())
            .orElseThrow(() -> new RuntimeException("Cannot find current user."));
    }

    public void addBorrowedBook(BorrowedBookDTO dto) {
        BorrowedBook book = new BorrowedBook(
            getUserLoggedIn(),
            dto.name(),
            dto.author(),
            dto.coverUrl(),
            dto.coverPublicId(),
            dto.reading(),
            dto.dateBorrowed(),
            dto.dateReturned(),
            dto.dueDate(),
            dto.returned(),
            dto.borrowedFrom()
        );
        borrowedBookRepository.save(book);
    }

    public BoughtBook addBoughtBook(BoughtBookDTO dto) {
        BoughtBook book = new BoughtBook(
            getUserLoggedIn(),
            dto.name(),
            dto.author(),
            dto.coverUrl(),
            dto.coverPublicId(),
            dto.reading(),
            dto.dateBought(),
            dto.boughtFrom()
        );
        return boughtBookRepository.save(book);
    }

    BorrowedBookDTO toBorrowedDto(BorrowedBook book) {
        return new BorrowedBookDTO(
            book.getName(),
            book.getAuthor(),
            book.getCoverUrl(),
            book.getCoverPublicId(),
            book.isReading(),
            book.getObtained(),
            book.getDateBorrowed(),
            book.getDateReturned(),
            book.getDueDate(),
            book.isReturned(),
            book.getBorrowedFrom()
        );
    }

    BoughtBookDTO toBoughtDto(BoughtBook book) {
        return new BoughtBookDTO(
            book.getName(),
            book.getAuthor(),
            book.getCoverUrl(),
            book.getCoverPublicId(),
            book.isReading(),
            book.getObtained(),
            book.getDateBought(),
            book.getBoughtFrom()
        );
    }

    public List<BorrowedBookDTO> getBorrowedBooks() {
        Long userId = getUserLoggedIn().getUserId();
        List<BorrowedBook> books = borrowedBookRepository
            .findByUser(userId)
            .orElse(List.of());
        return books.stream().map(this::toBorrowedDto).toList();
    }

    public List<BoughtBookDTO> getBoughtBooks() {
        Long userId = getUserLoggedIn().getUserId();
        List<BoughtBook> books = boughtBookRepository
            .findByUser(userId)
            .orElse(List.of());
        return books.stream().map(this::toBoughtDto).toList();
    }

}
