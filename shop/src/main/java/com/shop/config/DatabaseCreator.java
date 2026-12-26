package com.shop.config;

import java.sql.DriverManager;
import java.sql.SQLException;
import org.springframework.core.env.Environment;

public final class DatabaseCreator {
    private DatabaseCreator() {}

    // Connects to the built-in "postgres" database and creates ours if it is missing.
    public static void createIfMissing(Environment env) {
        String url = env.getRequiredProperty("spring.datasource.url").split("\\?")[0];
        int slash = url.lastIndexOf('/');
        String name = url.substring(slash + 1);

        try (var con = DriverManager.getConnection(url.substring(0, slash + 1) + "postgres",
                     env.getRequiredProperty("spring.datasource.username"),
                     env.getRequiredProperty("spring.datasource.password"));
             var check = con.prepareStatement("SELECT 1 FROM pg_database WHERE datname = ?")) {
            check.setString(1, name);
            try (var found = check.executeQuery()) {
                if (found.next()) return;
            }
            try (var create = con.createStatement()) {
                create.executeUpdate("CREATE DATABASE \"" + name.replace("\"", "\"\"") + "\"");
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Could not create database " + name, e);
        }
    }
}
