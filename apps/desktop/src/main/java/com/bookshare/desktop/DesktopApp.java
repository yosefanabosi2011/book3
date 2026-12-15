package com.bookshare.desktop;

import javafx.application.Application;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.scene.text.Font;
import javafx.stage.Stage;

public class DesktopApp extends Application {

    @Override
    public void start(Stage stage) throws Exception {
        // Attempt to load bundled/installed Arabic-friendly fonts if available.
        loadFont("/fonts/Cairo-Regular.ttf");
        loadFont("/fonts/Cairo-Bold.ttf");
        loadFont("/fonts/Tajawal-Regular.ttf");
        loadFont("/fonts/Tajawal-Bold.ttf");

        FXMLLoader loader = new FXMLLoader(DesktopApp.class.getResource("/com/bookshare/desktop/main-view.fxml"));
        Parent root = loader.load();

        Scene scene = new Scene(root, 1280, 800);
        scene.getStylesheets().add(DesktopApp.class.getResource("/com/bookshare/desktop/styles.css").toExternalForm());

        stage.setTitle("تبادل الكتب المدرسية - جت وباقة الغربية");
        stage.setMinWidth(980);
        stage.setMinHeight(700);
        stage.setScene(scene);
        stage.show();
    }

    private void loadFont(String resourcePath) {
        try (var stream = DesktopApp.class.getResourceAsStream(resourcePath)) {
            if (stream != null) {
                Font.loadFont(stream, 12);
            }
        } catch (Exception ignored) {
            // Font is optional; CSS fallback fonts will be used.
        }
    }

    public static void main(String[] args) {
        launch(args);
    }
}
