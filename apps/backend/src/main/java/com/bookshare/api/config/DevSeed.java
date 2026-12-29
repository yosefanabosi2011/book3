package com.bookshare.api.config;

import com.bookshare.api.model.BookEntity;
import com.bookshare.api.model.UserEntity;
import com.bookshare.api.repo.BookRepository;
import com.bookshare.api.repo.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Local development seed data; disabled with BOOKSHARE_DEV_SEED=false. */
@Component
public class DevSeed implements CommandLineRunner {
    private final AppProperties props;
    private final UserRepository users;
    private final BookRepository books;
    private final PasswordEncoder encoder;

    public DevSeed(AppProperties props, UserRepository users, BookRepository books, PasswordEncoder encoder) {
        this.props = props;
        this.users = users;
        this.books = books;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (!props.getDev().isSeed()) return;
        UserEntity admin = seedUser("admin@kitabi.app", "Admin@123", "المدير", "ADMIN", "فلسطين", "رام الله");
        UserEntity demo = seedUser("demo@kitabi.app", "123456", "يوسف", "USER", "فلسطين", "جنين");
        UserEntity sara = seedUser("sara@kitabi.app", "123456", "سارة", "USER", "فلسطين", "نابلس");
        if (books.count() == 0) {
            seedBook(demo.id, "النحو العربي المبسّط", "محمد إبراهيم", "كتب مدرسية", "الصف العاشر", "فلسطين", "جنين", "exchange", "جيدة جداً", "شرح مبسّط مع تمارين.");
            seedBook(demo.id, "قصص الأنبياء", "علي الطنطاوي", "كتب دينية", "", "فلسطين", "جنين", "donate", "جيدة", "نسخة كاملة بحالة ممتازة.");
            seedBook(sara.id, "الأمير الصغير", "أنطوان دو سانت إكزوبيري", "روايات", "", "فلسطين", "نابلس", "exchange", "كالجديدة", "ترجمة عربية ممتازة.");
            seedBook(sara.id, "أساسيات البرمجة", "أحمد حسن", "تقنية وبرمجة", "", "فلسطين", "نابلس", "donate", "مستعملة", "مناسبة للمبتدئين.");
        }
        if (admin == null || demo == null || sara == null) return;
    }

    private UserEntity seedUser(String email, String password, String name, String role,
                                String country, String city) {
        return users.findByEmail(email).orElseGet(() -> {
            UserEntity u = new UserEntity();
            u.email = email;
            u.passwordHash = encoder.encode(password);
            u.name = name;
            u.role = role;
            u.country = country;
            u.city = city;
            return users.save(u);
        });
    }

    private void seedBook(Long ownerId, String title, String author, String category, String grade,
                          String country, String city, String type, String condition, String description) {
        BookEntity b = new BookEntity();
        b.ownerId = ownerId;
        b.title = title;
        b.author = author;
        b.category = category;
        b.grade = grade;
        b.country = country;
        b.city = city;
        b.type = type;
        b.condition = condition;
        b.description = description;
        b.status = "available";
        books.save(b);
    }
}
