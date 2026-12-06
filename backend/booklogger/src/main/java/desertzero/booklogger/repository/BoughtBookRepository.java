package desertzero.booklogger.repository;

import desertzero.booklogger.entity.BoughtBook;
import org.springframework.stereotype.Repository;

@Repository
public interface BoughtBookRepository extends BookRepository<BoughtBook>{}
