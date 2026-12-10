package desertzero.booklogger.service;

import desertzero.booklogger.entity.BorrowedBook;
import desertzero.booklogger.entity.BoughtBook;
import desertzero.booklogger.entity.FutureBook;
import desertzero.booklogger.entity.User;
import desertzero.booklogger.repository.BorrowedBookRepository;
import desertzero.booklogger.repository.BoughtBookRepository;
import desertzero.booklogger.repository.FutureBookRepository;
import desertzero.booklogger.repository.UserRepository;
import desertzero.booklogger.service.dto.BookDTO;
import desertzero.booklogger.service.dto.BorrowedBookDTO;
import desertzero.booklogger.service.dto.BoughtBookDTO;
import desertzero.booklogger.service.dto.FutureBookDTO;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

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

    public void addBoughtBook(BoughtBookDTO dto) {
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
        boughtBookRepository.save(book);
    }

    public void addFutureBook(FutureBookDTO dto) {
        FutureBook book = new FutureBook(
            getUserLoggedIn(),
            dto.name(),
            dto.author(),
            dto.coverUrl(),
            dto.coverPublicId(),
            dto.obtaining(),
            dto.location()
        );
        futureBookRepository.save(book);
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

    FutureBookDTO toFutureDto(FutureBook book) {
        return new FutureBookDTO(
            book.getName(),
            book.getAuthor(),
            book.getCoverUrl(),
            book.getCoverPublicId(),
            book.getObtaining(),
            book.getLocation()
        );
    }

    public List<BookDTO> getCurrentBooks() {
        Long userId = getUserLoggedIn().getUserId();
        List<BookDTO> books = new ArrayList<>(borrowedBookRepository
            .findByUser_userId(userId)
            .orElse(List.of())
            .stream()
            .map(this::toBorrowedDto)
            .map((book) -> (BookDTO) book)
            .toList());
        books.addAll(boughtBookRepository
            .findByUser_userId(userId)
            .orElse(List.of())
            .stream()
            .map(this::toBoughtDto)
            .map((book) -> (BookDTO) book)
            .toList()
        );
        return books;
    }

    public List<FutureBookDTO> getFutureBooks() {
        Long userId = getUserLoggedIn().getUserId();
        return futureBookRepository
            .findByUser_userId(userId)
            .orElse(List.of())
            .stream()
            .map(this::toFutureDto)
            .toList();
    }

}
