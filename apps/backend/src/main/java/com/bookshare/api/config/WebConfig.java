package com.bookshare.api.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final AppProperties props;

    public WebConfig(AppProperties props) { this.props = props; }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String dir = props.getUploads().getDir();
        if (!dir.endsWith("/") && !dir.endsWith("\\")) dir += "/";
        registry.addResourceHandler("/uploads/**").addResourceLocations("file:" + dir);
    }
}
