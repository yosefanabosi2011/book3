package com.bookshare.desktop;

import javafx.application.Application;
import javafx.geometry.Insets;
import javafx.scene.Scene;
import javafx.scene.control.Label;
import javafx.scene.layout.VBox;
import javafx.stage.Stage;

public class DesktopApp extends Application {
    @Override
    public void start(Stage stage) {
        Label title = new Label("BookShare Desktop (Admin shell)");
        title.setStyle("-fx-font-size: 20px; -fx-font-weight: bold;");
        Label subtitle = new Label("Jatt / Baqa al-Gharbiyye - foundation scaffold");
        VBox root = new VBox(12, title, subtitle);
        root.setPadding(new Insets(24));
        stage.setTitle("BookShare Desktop");
        stage.setScene(new Scene(root, 640, 360));
        stage.show();
    }

    public static void main(String[] args) {
        launch(args);
    }
}
