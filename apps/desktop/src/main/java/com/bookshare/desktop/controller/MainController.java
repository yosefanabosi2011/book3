package com.bookshare.desktop.controller;

import com.bookshare.desktop.model.Book;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.fxml.FXML;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Node;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.FileChooser;

import java.io.File;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

public class MainController {

    // Navigation / pages
    @FXML private Button navHomeBtn;
    @FXML private Button navAddBtn;
    @FXML private Button navRequestsBtn;
    @FXML private ScrollPane homeView;
    @FXML private ScrollPane addBookView;
    @FXML private ScrollPane requestsView;
    @FXML private ScrollPane detailsView;

    // Home
    @FXML private Label availableCountLabel;
    @FXML private Label requestsCountLabel;
    @FXML private Label resultsCountLabel;
    @FXML private Label feedbackLabel;
    @FXML private TextField searchField;
    @FXML private ComboBox<String> gradeFilter;
    @FXML private ComboBox<String> schoolFilter;
    @FXML private ComboBox<String> townFilter;
    @FXML private ComboBox<String> statusFilter;
    @FXML private ComboBox<String> bundleFilter;
    @FXML private FlowPane booksGrid;
    @FXML private VBox emptyStateBox;

    // Add book form
    @FXML private Label formMessageLabel;
    @FXML private TextField bookNameField;
    @FXML private ComboBox<String> bookGradeField;
    @FXML private TextField bookSchoolField;
    @FXML private ComboBox<String> bookTownField;
    @FXML private TextField bookYearField;
    @FXML private ComboBox<String> bookConditionField;
    @FXML private TextField bookWhatsappField;
    @FXML private TextField bookPhotoField;
    @FXML private CheckBox bundleCheck;
    @FXML private TextArea bundleItemsArea;
    @FXML private CheckBox freeRuleCheck;

    // Requests
    @FXML private Label requestFormMessageLabel;
    @FXML private TextField requestBookNameField;
    @FXML private ComboBox<String> requestGradeField;
    @FXML private ComboBox<String> requestTownField;
    @FXML private TextField requestWhatsappField;
    @FXML private VBox requestsListBox;
    @FXML private VBox requestsEmptyState;
    @FXML private Label requestsListCountLabel;

    // Details
    @FXML private StackPane detailsImagePane;
    @FXML private Label detailsStatusBadge;
    @FXML private Label detailsBundleBadge;
    @FXML private Label detailsTitle;
    @FXML private Label detailsMeta;
    @FXML private Label detailsGrade;
    @FXML private Label detailsTown;
    @FXML private Label detailsSchool;
    @FXML private Label detailsYear;
    @FXML private Label detailsCondition;
    @FXML private Label detailsContact;
    @FXML private VBox detailsBundleBox;
    @FXML private Label detailsBundleItems;
    @FXML private Label detailsWarning;
    @FXML private Button detailsWhatsappBtn;

    private final ObservableList<Book> books = FXCollections.observableArrayList();
    private final ObservableList<BookRequest> requests = FXCollections.observableArrayList();
    private Book currentDetailsBook;

    @FXML
    public void initialize() {
        setupFilters();
        setupForms();
        seedData();
        refreshSchoolFilterOptions();
        renderRequests();
        applyFilters();
        updateStats();
        showHome();
    }

    private void setupFilters() {
        gradeFilter.setItems(FXCollections.observableArrayList(
                "كل الصفوف", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"
        ));
        gradeFilter.getSelectionModel().selectFirst();

        townFilter.setItems(FXCollections.observableArrayList("كل البلدات", "جت", "باقة الغربية"));
        townFilter.getSelectionModel().selectFirst();

        statusFilter.setItems(FXCollections.observableArrayList("كل الحالات", "متوفر", "محجوز", "تم التسليم"));
        statusFilter.getSelectionModel().selectFirst();

        bundleFilter.setItems(FXCollections.observableArrayList("الكل", "كتاب واحد", "باقة صف كامل"));
        bundleFilter.getSelectionModel().selectFirst();

        schoolFilter.setItems(FXCollections.observableArrayList("كل المدارس"));
        schoolFilter.getSelectionModel().selectFirst();

        searchField.textProperty().addListener((obs, oldV, newV) -> applyFilters());
        gradeFilter.valueProperty().addListener((obs, o, n) -> applyFilters());
        townFilter.valueProperty().addListener((obs, o, n) -> applyFilters());
        statusFilter.valueProperty().addListener((obs, o, n) -> applyFilters());
        bundleFilter.valueProperty().addListener((obs, o, n) -> applyFilters());
        schoolFilter.valueProperty().addListener((obs, o, n) -> applyFilters());
    }

    private void setupForms() {
        ObservableList<String> grades = FXCollections.observableArrayList("1","2","3","4","5","6","7","8","9","10","11","12");
        bookGradeField.setItems(grades);
        requestGradeField.setItems(grades);

        ObservableList<String> towns = FXCollections.observableArrayList("جت", "باقة الغربية");
        bookTownField.setItems(towns);
        requestTownField.setItems(towns);

        bookConditionField.setItems(FXCollections.observableArrayList("جديد", "جيد", "مكتوب فيه"));

        bundleItemsArea.disableProperty().bind(bundleCheck.selectedProperty().not());
        bundleCheck.selectedProperty().addListener((obs, was, isNow) -> {
            if (!isNow) {
                bundleItemsArea.clear();
            }
        });
    }

    private void seedData() {
        books.addAll(
                new Book("الرياضيات", "5", "مدرسة ابن خلدون", "جت", "2024", "جيد", "AVAILABLE", false, ""),
                new Book("اللغة العربية", "7", "مدرسة الرازي", "باقة الغربية", "2023", "جديد", "AVAILABLE", false, ""),
                new Book("العلوم", "9", "مدرسة المتنبي", "جت", "2022", "مكتوب فيه", "RESERVED", false, ""),
                new Book("باقة كتب الصف الرابع", "4", "مدرسة السلام", "باقة الغربية", "2023", "جيد", "AVAILABLE", true,
                        "الرياضيات، اللغة العربية، العلوم، اللغة الإنجليزية"),
                new Book("اللغة الإنجليزية", "6", "مدرسة النور", "جت", "2021", "جيد", "TAKEN", false, ""),
                new Book("التاريخ", "10", "مدرسة الأمل", "باقة الغربية", "2024", "جديد", "AVAILABLE", false, "")
        );

        requests.addAll(
                new BookRequest("كتاب العلوم للصف الثامن", "8", "جت", "0501234567"),
                new BookRequest("لغة إنجليزية للصف الثالث", "3", "باقة الغربية", "0527654321")
        );
    }

    @FXML
    private void showHome() {
        setActivePage(homeView, navHomeBtn);
    }

    @FXML
    private void showAddBook() {
        setActivePage(addBookView, navAddBtn);
        hideFormMessage(formMessageLabel);
    }

    @FXML
    private void showRequests() {
        setActivePage(requestsView, navRequestsBtn);
        hideFormMessage(requestFormMessageLabel);
        renderRequests();
    }

    private void showDetails(Book book) {
        currentDetailsBook = book;
        populateDetails(book);
        setActivePage(detailsView, null);
    }

    private void setActivePage(ScrollPane active, Button activeNav) {
        homeView.setVisible(active == homeView);
        homeView.setManaged(active == homeView);
        addBookView.setVisible(active == addBookView);
        addBookView.setManaged(active == addBookView);
        requestsView.setVisible(active == requestsView);
        requestsView.setManaged(active == requestsView);
        detailsView.setVisible(active == detailsView);
        detailsView.setManaged(active == detailsView);

        updateNavState(navHomeBtn, activeNav == navHomeBtn);
        updateNavState(navAddBtn, activeNav == navAddBtn);
        updateNavState(navRequestsBtn, activeNav == navRequestsBtn);
    }

    private void updateNavState(Button button, boolean active) {
        button.getStyleClass().removeAll("nav-btn-active");
        if (active) {
            button.getStyleClass().add("nav-btn-active");
        }
    }

    @FXML
    private void applyFilters() {
        String q = safe(searchField.getText()).toLowerCase(Locale.ROOT);
        String grade = valueOrAll(gradeFilter);
        String school = valueOrAll(schoolFilter);
        String town = valueOrAll(townFilter);
        String status = valueOrAll(statusFilter);
        String bundle = valueOrAll(bundleFilter);

        List<Book> filtered = books.stream()
                .filter(b -> q.isEmpty() || b.getTitle().toLowerCase(Locale.ROOT).contains(q) || b.getSchool().toLowerCase(Locale.ROOT).contains(q))
                .filter(b -> grade.equals("كل الصفوف") || b.getGrade().equals(grade))
                .filter(b -> school.equals("كل المدارس") || b.getSchool().equals(school))
                .filter(b -> town.equals("كل البلدات") || b.getTown().equals(town))
                .filter(b -> status.equals("كل الحالات") || statusLabel(b.getStatus()).equals(status))
                .filter(b -> {
                    if (bundle.equals("الكل")) return true;
                    if (bundle.equals("باقة صف كامل")) return b.isBundle();
                    return !b.isBundle();
                })
                .sorted(Comparator
                        .comparingInt((Book b) -> statusRank(b.getStatus()))
                        .thenComparing(books::indexOf, Comparator.reverseOrder()))
                .collect(Collectors.toList());

        renderBooks(filtered);
        resultsCountLabel.setText(filtered.size() + " نتيجة");
        emptyStateBox.setVisible(filtered.isEmpty());
        emptyStateBox.setManaged(filtered.isEmpty());
    }

    @FXML
    private void clearFilters() {
        searchField.clear();
        gradeFilter.getSelectionModel().select("كل الصفوف");
        schoolFilter.getSelectionModel().select("كل المدارس");
        townFilter.getSelectionModel().select("كل البلدات");
        statusFilter.getSelectionModel().select("كل الحالات");
        bundleFilter.getSelectionModel().select("الكل");
        applyFilters();
    }

    private void renderBooks(List<Book> list) {
        booksGrid.getChildren().clear();
        for (Book book : list) {
            booksGrid.getChildren().add(createBookCard(book));
        }
    }

    private Node createBookCard(Book book) {
        VBox card = new VBox(10);
        card.getStyleClass().add("book-card");
        card.setPrefWidth(290);
        card.setMinWidth(290);
        card.setMaxWidth(290);
        card.setPadding(new Insets(14));
        if ("TAKEN".equals(book.getStatus())) {
            card.getStyleClass().add("book-card-taken");
        }

        StackPane image = new StackPane();
        image.getStyleClass().add("book-image");
        image.setPrefHeight(145);
        Label imageIcon = new Label(book.isBundle() ? "📚" : "📗");
        imageIcon.getStyleClass().add("book-image-icon");
        image.getChildren().add(imageIcon);

        HBox badges = new HBox(6);
        badges.setAlignment(Pos.CENTER_RIGHT);
        Label statusBadge = new Label(statusLabel(book.getStatus()));
        statusBadge.getStyleClass().addAll("badge", statusBadgeClass(book.getStatus()));
        badges.getChildren().add(statusBadge);
        if (book.isBundle()) {
            Label bundleBadge = new Label("باقة صف");
            bundleBadge.getStyleClass().addAll("badge", "badge-bundle");
            badges.getChildren().add(bundleBadge);
        }

        Label title = new Label(book.getTitle());
        title.getStyleClass().add("book-title");
        title.setWrapText(true);
        title.setMinHeight(44);

        Label meta1 = new Label("الصف " + book.getGrade() + " • " + book.getTown());
        meta1.getStyleClass().add("book-meta");
        Label meta2 = new Label(book.getSchool() + " • " + book.getCondition());
        meta2.getStyleClass().add("book-meta");
        meta2.setWrapText(true);

        HBox actions = new HBox(8);
        actions.setAlignment(Pos.CENTER_RIGHT);

        Button detailsBtn = new Button("عرض التفاصيل");
        detailsBtn.getStyleClass().add("ghost-btn");
        detailsBtn.setOnAction(e -> showDetails(book));

        Button whatsappBtn = new Button("واتساب");
        whatsappBtn.getStyleClass().add("whatsapp-btn-small");
        whatsappBtn.setDisable("TAKEN".equals(book.getStatus()));
        whatsappBtn.setOnAction(e -> showWhatsappInfo(book));

        Region spacer = new Region();
        HBox.setHgrow(spacer, Priority.ALWAYS);
        actions.getChildren().addAll(detailsBtn, spacer, whatsappBtn);

        card.getChildren().addAll(image, badges, title, meta1, meta2, actions);
        card.setOnMouseClicked(e -> showDetails(book));
        return card;
    }

    private void populateDetails(Book book) {
        detailsTitle.setText(book.getTitle());
        detailsMeta.setText("كتاب مدرسي مجاني للتبادل داخل " + book.getTown());
        detailsGrade.setText("الصف " + book.getGrade());
        detailsTown.setText(book.getTown());
        detailsSchool.setText(book.getSchool());
        detailsYear.setText(emptyFallback(book.getEditionYear()));
        detailsCondition.setText(book.getCondition());
        detailsContact.setText("واتساب (رقم ولي الأمر)");

        detailsStatusBadge.setText(statusLabel(book.getStatus()));
        detailsStatusBadge.getStyleClass().removeAll("badge-available", "badge-reserved", "badge-taken");
        detailsStatusBadge.getStyleClass().add(statusBadgeClass(book.getStatus()));

        detailsBundleBadge.setVisible(book.isBundle());
        detailsBundleBadge.setManaged(book.isBundle());
        detailsBundleBox.setVisible(book.isBundle());
        detailsBundleBox.setManaged(book.isBundle());
        detailsBundleItems.setText(book.getIncludedBooks());

        boolean taken = "TAKEN".equals(book.getStatus());
        detailsWarning.setVisible(taken);
        detailsWarning.setManaged(taken);
        detailsWhatsappBtn.setDisable(taken);

        detailsImagePane.getChildren().clear();
        Label icon = new Label(book.isBundle() ? "📦" : "📘");
        icon.getStyleClass().add("details-image-icon");
        VBox imageBox = new VBox(8, icon, new Label("صورة الكتاب (عنصر نائب)"));
        imageBox.setAlignment(Pos.CENTER);
        ((Label) imageBox.getChildren().get(1)).getStyleClass().add("muted-label");
        detailsImagePane.getChildren().add(imageBox);
    }

    @FXML
    private void contactCurrentBook() {
        if (currentDetailsBook != null) {
            showWhatsappInfo(currentDetailsBook);
        }
    }

    @FXML
    private void reportCurrentBook() {
        if (currentDetailsBook != null) {
            showReportDialog(currentDetailsBook.getTitle());
        }
    }

    private void showWhatsappInfo(Book book) {
        if ("TAKEN".equals(book.getStatus())) {
            showFeedback("هذا الكتاب تم تسليمه ولا يمكن التواصل بشأنه.", false);
            return;
        }
        String message = "مرحبا، شفت كتاب " + book.getTitle() + " للصف " + book.getGrade() + " بالموقع، لسا متوفر؟";
        String phone = "9725XXXXXXXX"; // demo placeholder in UI prototype
        Alert alert = new Alert(Alert.AlertType.INFORMATION);
        alert.setTitle("التواصل عبر واتساب");
        alert.setHeaderText("سيتم فتح واتساب برسالة جاهزة (في النسخة النهائية)");
        alert.setContentText("الرقم (بعد التحويل): " + phone + "\n\nالرسالة:\n" + message
                + "\n\nملاحظة: في تطبيق الويب سيتم فتح الرابط: wa.me/" + phone);
        alert.getDialogPane().setNodeOrientation(javafx.geometry.NodeOrientation.RIGHT_TO_LEFT);
        alert.showAndWait();
    }

    private void showReportDialog(String itemTitle) {
        ChoiceDialog<String> dialog = new ChoiceDialog<>("بيع/مقابل مال", "بيع/مقابل مال", "معلومات خاطئة", "محتوى غير لائق", "سبب آخر");
        dialog.setTitle("تبليغ عن إعلان");
        dialog.setHeaderText("تبليغ عن: " + itemTitle);
        dialog.setContentText("اختر سبب التبليغ:");
        dialog.getDialogPane().setNodeOrientation(javafx.geometry.NodeOrientation.RIGHT_TO_LEFT);
        dialog.showAndWait().ifPresent(reason -> showFeedback("تم استلام التبليغ (سبب: " + reason + "). شكرًا لمساعدتك.", true));
    }

    @FXML
    private void choosePhoto() {
        FileChooser chooser = new FileChooser();
        chooser.setTitle("اختيار صورة الكتاب");
        chooser.getExtensionFilters().add(new FileChooser.ExtensionFilter("صور", "*.png", "*.jpg", "*.jpeg", "*.webp"));
        File file = chooser.showOpenDialog(bookPhotoField.getScene().getWindow());
        if (file != null) {
            bookPhotoField.setText(file.getAbsolutePath());
        }
    }

    @FXML
    private void submitBook() {
        hideFormMessage(formMessageLabel);

        String name = safe(bookNameField.getText());
        String grade = valueOrNull(bookGradeField);
        String school = safe(bookSchoolField.getText());
        String town = valueOrNull(bookTownField);
        String year = safe(bookYearField.getText());
        String condition = valueOrNull(bookConditionField);
        String whatsapp = safe(bookWhatsappField.getText());
        boolean isBundle = bundleCheck.isSelected();
        String bundleItems = safe(bundleItemsArea.getText());

        List<String> errors = new ArrayList<>();
        if (name.isEmpty()) errors.add("اسم الكتاب مطلوب.");
        if (grade == null) errors.add("يرجى اختيار الصف.");
        if (school.isEmpty()) errors.add("اسم المدرسة مطلوب.");
        if (town == null) errors.add("يرجى اختيار البلدة.");
        if (condition == null) errors.add("يرجى اختيار حالة الكتاب.");
        if (whatsapp.isEmpty()) errors.add("رقم واتساب مطلوب.");
        else if (!isValidLocalWhatsapp(whatsapp)) errors.add("رقم واتساب غير صحيح. استخدم الصيغة 05XXXXXXXX.");
        if (!year.isEmpty() && !year.matches("\\d{4}")) errors.add("سنة الطبعة يجب أن تكون 4 أرقام (مثال: 2024).");
        if (isBundle && bundleItems.isEmpty()) errors.add("يرجى كتابة الكتب المشمولة في الباقة.");
        if (!freeRuleCheck.isSelected()) errors.add("يجب الموافقة على أن الكتاب مجاني ومنع البيع قبل النشر.");

        if (!errors.isEmpty()) {
            showFormMessage(formMessageLabel, String.join("\n", errors), true);
            return;
        }

        Book newBook = new Book(name, grade, school, town, year, condition, "AVAILABLE", isBundle, bundleItems);
        books.add(0, newBook);
        refreshSchoolFilterOptions();
        clearBookForm();
        updateStats();
        applyFilters();
        showHome();
        showFeedback("تم نشر الكتاب بنجاح. (في النسخة النهائية سيظهر رابط سري للمالك لحفظه عبر واتساب)", true);
    }

    @FXML
    private void clearBookForm() {
        hideFormMessage(formMessageLabel);
        bookNameField.clear();
        bookGradeField.getSelectionModel().clearSelection();
        bookSchoolField.clear();
        bookTownField.getSelectionModel().clearSelection();
        bookYearField.clear();
        bookConditionField.getSelectionModel().clearSelection();
        bookWhatsappField.clear();
        bookPhotoField.clear();
        bundleCheck.setSelected(false);
        bundleItemsArea.clear();
        freeRuleCheck.setSelected(false);
    }

    @FXML
    private void submitRequest() {
        hideFormMessage(requestFormMessageLabel);
        String name = safe(requestBookNameField.getText());
        String grade = valueOrNull(requestGradeField);
        String town = valueOrNull(requestTownField);
        String whatsapp = safe(requestWhatsappField.getText());

        List<String> errors = new ArrayList<>();
        if (name.isEmpty()) errors.add("اسم الكتاب المطلوب مطلوب.");
        if (grade == null) errors.add("يرجى اختيار الصف.");
        if (town == null) errors.add("يرجى اختيار البلدة.");
        if (whatsapp.isEmpty()) errors.add("رقم واتساب مطلوب.");
        else if (!isValidLocalWhatsapp(whatsapp)) errors.add("رقم واتساب غير صحيح. استخدم الصيغة 05XXXXXXXX.");

        if (!errors.isEmpty()) {
            showFormMessage(requestFormMessageLabel, String.join("\n", errors), true);
            return;
        }

        requests.add(0, new BookRequest(name, grade, town, whatsapp));
        requestBookNameField.clear();
        requestGradeField.getSelectionModel().clearSelection();
        requestTownField.getSelectionModel().clearSelection();
        requestWhatsappField.clear();
        renderRequests();
        updateStats();
        showFeedback("تم نشر الطلب بنجاح. يمكن لمن يملك الكتاب التواصل معك عبر واتساب.", true);
    }

    private void renderRequests() {
        requestsListBox.getChildren().clear();
        for (BookRequest req : requests) {
            requestsListBox.getChildren().add(createRequestCard(req));
        }
        requestsListCountLabel.setText(requests.size() + " طلب");
        boolean empty = requests.isEmpty();
        requestsEmptyState.setVisible(empty);
        requestsEmptyState.setManaged(empty);
    }

    private Node createRequestCard(BookRequest req) {
        VBox card = new VBox(8);
        card.getStyleClass().add("request-card");
        card.setPadding(new Insets(14));

        Label title = new Label(req.title());
        title.getStyleClass().add("book-title");
        title.setWrapText(true);

        Label meta = new Label("الصف " + req.grade() + " • " + req.town());
        meta.getStyleClass().add("book-meta");

        Label note = new Label("هل لديك هذا الكتاب؟ تواصل مع صاحب الطلب عبر واتساب.");
        note.getStyleClass().add("hint-label");
        note.setWrapText(true);

        HBox actions = new HBox(8);
        actions.setAlignment(Pos.CENTER_RIGHT);
        Button haveItBtn = new Button("عندي هذا الكتاب");
        haveItBtn.getStyleClass().add("whatsapp-btn-small");
        haveItBtn.setOnAction(e -> {
            Alert alert = new Alert(Alert.AlertType.INFORMATION);
            alert.setTitle("تواصل مع صاحب الطلب");
            alert.setHeaderText("سيتم فتح واتساب برسالة جاهزة (في النسخة النهائية)");
            alert.setContentText("الرسالة المقترحة:\nمرحبا، شفت طلبك لكتاب " + req.title() + " للصف " + req.grade() + "، وعندي الكتاب.");
            alert.getDialogPane().setNodeOrientation(javafx.geometry.NodeOrientation.RIGHT_TO_LEFT);
            alert.showAndWait();
        });

        Button deleteBtn = new Button("حذف (رابط سري)");
        deleteBtn.getStyleClass().add("ghost-danger-btn");
        deleteBtn.setOnAction(e -> showFeedback("في النسخة النهائية سيتم حذف الطلب عبر رابط سري خاص بصاحب الطلب.", true));

        Region spacer = new Region();
        HBox.setHgrow(spacer, Priority.ALWAYS);
        actions.getChildren().addAll(deleteBtn, spacer, haveItBtn);

        card.getChildren().addAll(title, meta, note, actions);
        return card;
    }

    private void refreshSchoolFilterOptions() {
        String selected = valueOrAll(schoolFilter);
        List<String> schools = books.stream().map(Book::getSchool).distinct().sorted().collect(Collectors.toList());
        List<String> items = new ArrayList<>();
        items.add("كل المدارس");
        items.addAll(schools);
        schoolFilter.setItems(FXCollections.observableArrayList(items));
        if (items.contains(selected)) {
            schoolFilter.getSelectionModel().select(selected);
        } else {
            schoolFilter.getSelectionModel().selectFirst();
        }
    }

    private void updateStats() {
        long available = books.stream().filter(b -> "AVAILABLE".equals(b.getStatus())).count();
        availableCountLabel.setText(String.valueOf(available));
        requestsCountLabel.setText(String.valueOf(requests.size()));
    }

    private void showFeedback(String message, boolean success) {
        feedbackLabel.setText(message);
        feedbackLabel.setVisible(true);
        feedbackLabel.setManaged(true);
        feedbackLabel.getStyleClass().removeAll("feedback-success", "feedback-error");
        feedbackLabel.getStyleClass().add(success ? "feedback-success" : "feedback-error");
    }

    private void showFormMessage(Label label, String message, boolean error) {
        label.setText(message);
        label.setVisible(true);
        label.setManaged(true);
        label.getStyleClass().removeAll("feedback-success", "feedback-error");
        label.getStyleClass().add(error ? "feedback-error" : "feedback-success");
    }

    private void hideFormMessage(Label label) {
        label.setText("");
        label.setVisible(false);
        label.setManaged(false);
    }

    private static String safe(String s) { return s == null ? "" : s.trim(); }
    private static String valueOrNull(ComboBox<String> cb) {
        String v = cb.getValue();
        return (v == null || v.isBlank()) ? null : v;
    }
    private static String valueOrAll(ComboBox<String> cb) {
        String v = cb.getValue();
        return (v == null || v.isBlank()) ? cb.getItems().isEmpty() ? "" : cb.getItems().get(0) : v;
    }
    private static String emptyFallback(String s) { return (s == null || s.isBlank()) ? "غير محدد" : s; }

    private static boolean isValidLocalWhatsapp(String number) {
        return number.matches("05\\d{8}");
    }

    private static String statusLabel(String status) {
        return switch (status) {
            case "RESERVED" -> "محجوز";
            case "TAKEN" -> "تم التسليم";
            default -> "متوفر";
        };
    }

    private static String statusBadgeClass(String status) {
        return switch (status) {
            case "RESERVED" -> "badge-reserved";
            case "TAKEN" -> "badge-taken";
            default -> "badge-available";
        };
    }

    private static int statusRank(String status) {
        return switch (status) {
            case "AVAILABLE" -> 0;
            case "RESERVED" -> 1;
            default -> 2;
        };
    }

    // simple local UI model for requests (prototype data)
    private record BookRequest(String title, String grade, String town, String whatsapp) {}
}
