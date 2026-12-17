package desertzero.booklogger.repository;

import desertzero.booklogger.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.NoRepositoryBean;

import java.util.List;
import java.util.Optional;

@NoRepositoryBean
public interface BookRepository<T extends Book> extends JpaRepository<T, Long> {
    Optional<List<T>> findByUser_userId(Long userId);
    Optional<T> findByBookIdAndUser_UserId(Long bookId, Long userId);
    long deleteByUser_userId(Long userId);
    long deleteByBookIdAndUser_UserId(Long bookId, Long userId);
}

