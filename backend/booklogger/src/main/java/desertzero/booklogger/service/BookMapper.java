package desertzero.booklogger.service;

import desertzero.booklogger.entity.BorrowedBook;
import desertzero.booklogger.entity.BoughtBook;
import desertzero.booklogger.entity.FutureBook;
import desertzero.booklogger.service.dto.BorrowedBookDTO;
import desertzero.booklogger.service.dto.BoughtBookDTO;
import desertzero.booklogger.service.dto.FutureBookDTO;
import org.springframework.stereotype.Component;

@Component
public class BookMapper {

    private final UserService userService;

    public BookMapper(UserService userService) {
        this.userService = userService;
    }

    public BorrowedBook toBorrowedBook(BorrowedBookDTO dto) {
        return new BorrowedBook(
            userService.getUserLoggedIn(),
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
    }

    public BorrowedBookDTO toBorrowedDto(BorrowedBook book) {
        return new BorrowedBookDTO(
            book.getBookId(),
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

    public BoughtBook toBoughtBook(BoughtBookDTO dto) {
        return new BoughtBook(
            userService.getUserLoggedIn(),
            dto.name(),
            dto.author(),
            dto.coverUrl(),
            dto.coverPublicId(),
            dto.reading(),
            dto.dateBought(),
            dto.boughtFrom()
        );
    }

    public BoughtBookDTO toBoughtDto(BoughtBook book) {
        return new BoughtBookDTO(
            book.getBookId(),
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

    public FutureBook toFutureBook(FutureBookDTO dto) {
        return new FutureBook(
            userService.getUserLoggedIn(),
            dto.name(),
            dto.author(),
            dto.coverUrl(),
            dto.coverPublicId(),
            dto.obtaining(),
            dto.location()
        );
    }

    public FutureBookDTO toFutureDto(FutureBook book) {
        return new FutureBookDTO(
            book.getBookId(),
            book.getName(),
            book.getAuthor(),
            book.getCoverUrl(),
            book.getCoverPublicId(),
            book.getObtaining(),
            book.getLocation()
        );
    }

}
