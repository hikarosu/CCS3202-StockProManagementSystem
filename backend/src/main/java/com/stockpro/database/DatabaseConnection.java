package com.stockpro.database;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DatabaseConnection {

    private static final String url =
            System.getenv("STOCKPRO_url");

    private static final String username =
            System.getenv("STOCKPRO_username");

    private static final String password =
            System.getenv("STOCKPRO_password");

    private DatabaseConnection() {
    }

    public static Connection getConnection()
            throws SQLException {

        if (url == null ||
            username == null ||
            password == null) {

            throw new SQLException(
                "Database configuration is missing."
            );
        }

        return DriverManager.getConnection(
                url,
                username,
                password
        );
    }
}
