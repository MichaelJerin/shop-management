package com.shop;

import com.shop.config.DatabaseCreator;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationEnvironmentPreparedEvent;
import org.springframework.context.ApplicationListener;

@SpringBootApplication
public class ShopApplication {
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(ShopApplication.class);
        app.addListeners((ApplicationListener<ApplicationEnvironmentPreparedEvent>)
                event -> DatabaseCreator.createIfMissing(event.getEnvironment()));
        app.run(args);
    }
}
