package desertzero.booklogger.service;

import desertzero.booklogger.entity.*;
import desertzero.booklogger.repository.*;
import desertzero.booklogger.service.dto.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class BookService {

    private final BookMapper bookMapper;
    private final UserService userService;
    private final CoverService coverService;
    private final BorrowedBookRepository borrowedBookRepository;
    private final BoughtBookRepository boughtBookRepository;
    private final FutureBookRepository futureBookRepository;

    public BookService(BookMapper bookMapper, UserService userService, CoverService coverService, BorrowedBookRepository borrowedBookRepository, BoughtBookRepository boughtBookRepository, FutureBookRepository futureBookRepository) {
        this.bookMapper = bookMapper;
        this.userService = userService;
        this.coverService = coverService;
        this.borrowedBookRepository = borrowedBookRepository;
        this.boughtBookRepository = boughtBookRepository;
        this.futureBookRepository = futureBookRepository;
    }

    public void addBorrowedBooks(List<BorrowedBookDTO> dtos) {
        borrowedBookRepository.saveAll(dtos.stream()
            .map(bookMapper::toBorrowedBook)
            .toList());
    }

    public void addBorrowedBook(BorrowedBookDTO dto) {
        BorrowedBook book = bookMapper.toBorrowedBook(dto);
        borrowedBookRepository.save(book);
    }

    public void addBoughtBook(BoughtBookDTO dto) {
        BoughtBook book = bookMapper.toBoughtBook(dto);
        boughtBookRepository.save(book);
    }

    public void addBoughtBooks(List<BoughtBookDTO> dtos) {
        boughtBookRepository.saveAll(dtos.stream()
            .map(bookMapper::toBoughtBook)
            .toList());
    }

    public void addFutureBook(FutureBookDTO dto) {
        FutureBook book = bookMapper.toFutureBook(dto);
        futureBookRepository.save(book);
    }

    public void addFutureBooks(List<FutureBookDTO> dtos) {
        futureBookRepository.saveAll(
            dtos.stream()
                .map(bookMapper::toFutureBook)
                .toList()
        );
    }

    public List<BookDTO> getCurrentBooks() {
        Long userId = userService.getUserLoggedIn().getUserId();
        List<BookDTO> books = new ArrayList<>(borrowedBookRepository
            .findByUser_userId(userId)
            .orElse(List.of())
            .stream()
            .map(bookMapper::toBorrowedDto)
            .map(BookDTO.class::cast)
            .toList());
        books.addAll(boughtBookRepository
            .findByUser_userId(userId)
            .orElse(List.of())
            .stream()
            .map(bookMapper::toBoughtDto)
            .map(BookDTO.class::cast)
            .toList()
        );
        return books;
    }

    public BorrowedBookDTO getBorrowedBookById(Long id) {
        Long userId = userService.getUserLoggedIn().getUserId();
        return bookMapper.toBorrowedDto(
            borrowedBookRepository
                .findByBookIdAndUser_UserId(id, userId)
                .orElseThrow(() -> new IllegalArgumentException("Cannot find book."))
        );
    }

    public BoughtBookDTO getBoughtBookById(Long id) {
        Long userId = userService.getUserLoggedIn().getUserId();
        return bookMapper.toBoughtDto(
            boughtBookRepository
                .findByBookIdAndUser_UserId(id, userId)
                .orElseThrow(() -> new IllegalArgumentException("Cannot find book."))
        );
    }

    public List<FutureBookDTO> getFutureBooks() {
        Long userId = userService.getUserLoggedIn().getUserId();
        return futureBookRepository
            .findByUser_userId(userId)
            .orElse(List.of())
            .stream()
            .map(bookMapper::toFutureDto)
            .toList();
    }

    public FutureBookDTO getFutureBookById(Long id) {
        Long userId = userService.getUserLoggedIn().getUserId();
        return bookMapper.toFutureDto(
            futureBookRepository
                .findByBookIdAndUser_UserId(id, userId)
                .orElseThrow(() -> new IllegalArgumentException("Cannot find book."))
        );
    }

    // For extracting shared logic between update functions
    public void updateBook(Book book, BookDTO updatedBookDto) {
        book.setName(updatedBookDto.name());
        book.setAuthor(updatedBookDto.author());

        if(book.getCoverUrl() == null) {
            book.setCoverUrl(updatedBookDto.coverUrl());
            book.setCoverPublicId(updatedBookDto.coverPublicId());
        } else if(!book.getCoverUrl().equals(updatedBookDto.coverUrl())) {
            try {
                String prevId = book.getCoverPublicId();
                book.setCoverUrl(updatedBookDto.coverUrl());
                book.setCoverPublicId(updatedBookDto.coverPublicId());
                coverService.deleteCover(prevId);
            } catch (IOException ignored) {}
        }

    }

    public void updateBorrowedBook(BorrowedBookDTO updatedBookDto) {
        BorrowedBook book = borrowedBookRepository.findByBookIdAndUser_UserId(
            updatedBookDto.bookId(), userService.getUserLoggedIn().getUserId()
        ).orElseThrow(() -> new IllegalArgumentException("Book could not be updated"));

        updateBook(book, updatedBookDto);
        book.setReading(updatedBookDto.reading());
        book.setDateBorrowed(updatedBookDto.dateBorrowed());
        book.setDateReturned(updatedBookDto.dateReturned());
        book.setDueDate(updatedBookDto.dueDate());
        book.setReturned(updatedBookDto.returned());
        book.setBorrowedFrom(updatedBookDto.borrowedFrom());
        borrowedBookRepository.save(book);
    }

    public void updateBoughtBook(BoughtBookDTO updatedBookDto) {
        BoughtBook book = boughtBookRepository.findByBookIdAndUser_UserId(
            updatedBookDto.bookId(), userService.getUserLoggedIn().getUserId()
        ).orElseThrow(() -> new IllegalArgumentException("Book could not be updated"));

        updateBook(book, updatedBookDto);
        book.setReading(updatedBookDto.reading());
        book.setDateBought(updatedBookDto.dateBought());
        book.setBoughtFrom(updatedBookDto.boughtFrom());
        boughtBookRepository.save(book);
    }

    public void updateFutureBook(FutureBookDTO updatedBookDto) {
        FutureBook book = futureBookRepository.findByBookIdAndUser_UserId(
            updatedBookDto.bookId(), userService.getUserLoggedIn().getUserId()
        ).orElseThrow(() -> new IllegalArgumentException("Book could not be updated"));

        updateBook(book, updatedBookDto);
        book.setObtaining(updatedBookDto.obtaining());
        book.setLocation(updatedBookDto.location());
        futureBookRepository.save(book);
    }

    @Transactional
    public void deleteBook(DeleteRequest deleteRequest) {
        BookRepository repository = switch (deleteRequest.type()) {
            case "borrowed" -> borrowedBookRepository;
            case "bought" -> boughtBookRepository;
            default -> futureBookRepository;
        };

        Book book = (Book) repository.findByBookIdAndUser_UserId(
            deleteRequest.bookId(), userService.getUserLoggedIn().getUserId()
        ).orElse(null);

        long count = repository
            .deleteByBookIdAndUser_UserId(
                deleteRequest.bookId(), userService.getUserLoggedIn().getUserId()
            );
        if(count < 1) {
            throw new IllegalArgumentException("Book could not be deleted");
        }

        if(book != null && book.getCoverPublicId() != null) {
            try {
                coverService.deleteCover(book.getCoverPublicId());
            } catch (IOException ignored) {}
        }

    }

    @Transactional
    public void replaceBorrowedBooks(List<BorrowedBookDTO> dtos) {
        List<BorrowedBook> books = getCurrentBooks()
            .stream()
            .filter(BorrowedBookDTO.class::isInstance)
            .map((book) -> (BorrowedBookDTO) book)
            .map(bookMapper::toBorrowedBook)
            .toList();
        for(BorrowedBook book : books) {
            if(book.getCoverPublicId() != null) {
                try {
                    coverService.deleteCover(book.getCoverPublicId());
                } catch (IOException ignored) {}
            }
        }

        Long userId = userService.getUserLoggedIn().getUserId();
        borrowedBookRepository.deleteByUser_userId(userId);
        addBorrowedBooks(dtos);
    }

    @Transactional
    public void replaceBoughtBooks(List<BoughtBookDTO> dtos) {
        List<BoughtBook> books = getCurrentBooks()
            .stream()
            .filter(BoughtBookDTO.class::isInstance)
            .map((book) -> (BoughtBookDTO) book)
            .map(bookMapper::toBoughtBook)
            .toList();
        for(BoughtBook book : books) {
            if(book.getCoverPublicId() != null) {
                try {
                    coverService.deleteCover(book.getCoverPublicId());
                } catch (IOException ignored) {}
            }
        }

        Long userId = userService.getUserLoggedIn().getUserId();
        boughtBookRepository.deleteByUser_userId(userId);
        addBoughtBooks(dtos);
    }

    @Transactional
    public void replaceFutureBooks(List<FutureBookDTO> dtos) {
        List<FutureBook> books = getFutureBooks()
            .stream()
            .map(bookMapper::toFutureBook)
            .toList();
        for(FutureBook book : books) {
            if(book.getCoverPublicId() != null) {
                try {
                    coverService.deleteCover(book.getCoverPublicId());
                } catch (IOException ignored) {}
            }
        }

        Long userId = userService.getUserLoggedIn().getUserId();
        futureBookRepository.deleteByUser_userId(userId);
        addFutureBooks(dtos);
    }

}
