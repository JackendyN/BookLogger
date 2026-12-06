package desertzero.booklogger.repository;

import desertzero.booklogger.entity.BorrowedBook;
import org.springframework.stereotype.Repository;

@Repository
public interface BorrowedBookRepository extends BookRepository<BorrowedBook> {}
