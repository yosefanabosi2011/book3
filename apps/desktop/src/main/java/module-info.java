module com.bookshare.desktop {
    requires javafx.controls;
    requires javafx.fxml;

    opens com.bookshare.desktop.controller to javafx.fxml;
    exports com.bookshare.desktop;
}
