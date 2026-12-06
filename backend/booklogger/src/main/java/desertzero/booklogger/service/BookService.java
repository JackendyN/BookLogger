package desertzero.booklogger.service;

import desertzero.booklogger.entity.Book;
import desertzero.booklogger.repository.BorrowedBookRepository;
import desertzero.booklogger.repository.BoughtBookRepository;
import desertzero.booklogger.repository.FutureBookRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookService {

    private final BorrowedBookRepository borrowedBookRepository;
    private final BoughtBookRepository boughtBookRepository;
    private final FutureBookRepository futureBookRepository;

    public BookService(BorrowedBookRepository borrowedBookRepository, BoughtBookRepository boughtBookRepository, FutureBookRepository futureBookRepository) {
        this.borrowedBookRepository = borrowedBookRepository;
        this.boughtBookRepository = boughtBookRepository;
        this.futureBookRepository = futureBookRepository;
    }

}
