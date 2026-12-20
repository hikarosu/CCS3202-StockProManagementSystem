package com.stockpro.database;

import com.stockpro.model.Product;
import com.stockpro.model.StockTransaction;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;

import java.util.ArrayList;
import java.util.List;

public class DatabaseManager {

    // 1. LOAD PRODUCTS

    public List<Product> loadProducts() throws SQLException {

        List<Product> products = new ArrayList<>();

        String sql = """
                SELECT PRODUCT_CODE, PRODUCT_NAME, DESCRIPTION,
                       QUANTITY, MIN_STOCK_LEVEL
                FROM PRODUCTS
                ORDER BY PRODUCT_CODE
                """;

        try (Connection connection =
                     DatabaseConnection.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql);
             ResultSet resultSet = statement.executeQuery()) {

            while (resultSet.next()) {

                Product product = new Product();

                product.setProductCode(
                        resultSet.getString("PRODUCT_CODE"));

                product.setProductName(
                        resultSet.getString("PRODUCT_NAME"));

                product.setDescription(
                        resultSet.getString("DESCRIPTION"));

                product.setQuantity(
                        resultSet.getInt("QUANTITY"));

                product.setMinStockLevel(
                        resultSet.getInt("MIN_STOCK_LEVEL"));

                products.add(product);
            }
        }

        return products;
    }


    // 2. LOAD TRANSACTIONS

    public List<StockTransaction> loadTransactions()
            throws SQLException {

        List<StockTransaction> transactions =
                new ArrayList<>();

        String sql = """
                SELECT TRANSACTION_ID, PRODUCT_CODE,
                       PRODUCT_NAME, TYPE, QUANTITY,
                       TRANSACTION_DATE
                FROM STOCK_TRANSACTIONS
                ORDER BY TRANSACTION_DATE DESC,
                         TRANSACTION_ID DESC
                """;

        try (Connection connection =
                     DatabaseConnection.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql);
             ResultSet resultSet = statement.executeQuery()) {

            while (resultSet.next()) {

                StockTransaction transaction =
                        new StockTransaction();

                transaction.setTransactionId(
                        resultSet.getInt("TRANSACTION_ID"));

                transaction.setProductCode(
                        resultSet.getString("PRODUCT_CODE"));

                transaction.setProductName(
                        resultSet.getString("PRODUCT_NAME"));

                transaction.setType(
                        resultSet.getString("TYPE"));

                transaction.setQuantity(
                        resultSet.getInt("QUANTITY"));

                Timestamp timestamp =
                        resultSet.getTimestamp("TRANSACTION_DATE");

                if (timestamp != null) {
                    transaction.setTransactionDate(
                            timestamp.toLocalDateTime());
                }

                transactions.add(transaction);
            }
        }

        return transactions;
    }


    // 3. INSERT PRODUCT

    public void insertProduct(Product product)
            throws SQLException {

        String productSql = """
                INSERT INTO PRODUCTS
                (PRODUCT_CODE, PRODUCT_NAME, DESCRIPTION,
                 QUANTITY, MIN_STOCK_LEVEL)
                VALUES (?, ?, ?, ?, ?)
                """;

        try (Connection connection =
                     DatabaseConnection.getConnection()) {

            connection.setAutoCommit(false);

            try {

                // Insert product into PRODUCTS table.
                try (PreparedStatement statement =
                             connection.prepareStatement(productSql)) {

                    statement.setString(
                            1, product.getProductCode());

                    statement.setString(
                            2, product.getProductName());

                    statement.setString(
                            3, product.getDescription());

                    statement.setInt(
                            4, product.getQuantity());

                    statement.setInt(
                            5, product.getMinStockLevel());

                    statement.executeUpdate();
                }

                // Record initial stock if quantity is greater than zero.
                if (product.getQuantity() > 0) {

                    String transactionSql = """
                            INSERT INTO STOCK_TRANSACTIONS
                            (PRODUCT_CODE, PRODUCT_NAME,
                             TYPE, QUANTITY)
                            VALUES (?, ?, ?, ?)
                            """;

                    try (PreparedStatement statement =
                                 connection.prepareStatement(transactionSql)) {

                        statement.setString(
                                1, product.getProductCode());

                        statement.setString(
                                2, product.getProductName());

                        statement.setString(3, "IN");

                        statement.setInt(
                                4, product.getQuantity());

                        statement.executeUpdate();
                    }
                }

                connection.commit();

            } catch (SQLException | RuntimeException e) {

                connection.rollback();
                throw e;

            } finally {
                connection.setAutoCommit(true);
            }
        }
    }


    // 4. UPDATE PRODUCT

    public void updateProduct(Product product)
            throws SQLException {

        String sql = """
                UPDATE PRODUCTS
                SET PRODUCT_NAME = ?,
                    DESCRIPTION = ?,
                    MIN_STOCK_LEVEL = ?
                WHERE PRODUCT_CODE = ?
                """;

        try (Connection connection =
                     DatabaseConnection.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql)) {

            statement.setString(
                    1, product.getProductName());

            statement.setString(
                    2, product.getDescription());

            statement.setInt(
                    3, product.getMinStockLevel());

            statement.setString(
                    4, product.getProductCode());

            int rowsUpdated = statement.executeUpdate();

            if (rowsUpdated == 0) {
                throw new SQLException(
                        "Product not found: "
                        + product.getProductCode());
            }
        }
    }


    // 5. INSERT STOCK TRANSACTION

    public void insertTransaction(StockTransaction transaction)
            throws SQLException {

        String type = transaction.getType();

        if (!"IN".equals(type) && !"OUT".equals(type)) {
            throw new SQLException(
                    "Transaction type must be IN or OUT.");
        }

        if (transaction.getQuantity() <= 0) {
            throw new SQLException(
                    "Transaction quantity must be greater than zero.");
        }

        try (Connection connection =
                     DatabaseConnection.getConnection()) {

            connection.setAutoCommit(false);

            try {

                int currentQuantity;

                // Retrieve and lock the product row.
                String selectSql = """
                        SELECT QUANTITY
                        FROM PRODUCTS
                        WHERE PRODUCT_CODE = ?
                        FOR UPDATE
                        """;

                try (PreparedStatement statement =
                             connection.prepareStatement(selectSql)) {

                    statement.setString(
                            1, transaction.getProductCode());

                    try (ResultSet resultSet =
                                 statement.executeQuery()) {

                        if (!resultSet.next()) {
                            throw new SQLException(
                                    "Product not found: "
                                    + transaction.getProductCode());
                        }

                        currentQuantity =
                                resultSet.getInt("QUANTITY");
                    }
                }

                // Calculate updated stock quantity.
                int newQuantity;

                if ("IN".equals(type)) {

                    newQuantity = Math.addExact(
                            currentQuantity,
                            transaction.getQuantity());

                } else {

                    if (transaction.getQuantity()
                            > currentQuantity) {

                        throw new SQLException(
                                "Insufficient stock for product: "
                                + transaction.getProductCode());
                    }

                    newQuantity = currentQuantity
                            - transaction.getQuantity();
                }

                // Update product quantity.
                String updateSql = """
                        UPDATE PRODUCTS
                        SET QUANTITY = ?
                        WHERE PRODUCT_CODE = ?
                        """;

                try (PreparedStatement statement =
                             connection.prepareStatement(updateSql)) {

                    statement.setInt(1, newQuantity);

                    statement.setString(
                            2, transaction.getProductCode());

                    statement.executeUpdate();
                }

                // Insert transaction record.
                String transactionSql;

                if (transaction.getTransactionDate() == null) {

                    transactionSql = """
                            INSERT INTO STOCK_TRANSACTIONS
                            (PRODUCT_CODE, PRODUCT_NAME,
                             TYPE, QUANTITY)
                            VALUES (?, ?, ?, ?)
                            """;

                    try (PreparedStatement statement =
                                 connection.prepareStatement(transactionSql)) {

                        statement.setString(
                                1, transaction.getProductCode());

                        statement.setString(
                                2, transaction.getProductName());

                        statement.setString(3, type);

                        statement.setInt(
                                4, transaction.getQuantity());

                        statement.executeUpdate();
                    }

                } else {

                    transactionSql = """
                            INSERT INTO STOCK_TRANSACTIONS
                            (PRODUCT_CODE, PRODUCT_NAME, TYPE,
                             QUANTITY, TRANSACTION_DATE)
                            VALUES (?, ?, ?, ?, ?)
                            """;

                    try (PreparedStatement statement =
                                 connection.prepareStatement(transactionSql)) {

                        statement.setString(
                                1, transaction.getProductCode());

                        statement.setString(
                                2, transaction.getProductName());

                        statement.setString(3, type);

                        statement.setInt(
                                4, transaction.getQuantity());

                        statement.setTimestamp(
                                5, Timestamp.valueOf(
                                        transaction.getTransactionDate()));

                        statement.executeUpdate();
                    }
                }

                connection.commit();

            } catch (SQLException | RuntimeException e) {

                connection.rollback();
                throw e;

            } finally {
                connection.setAutoCommit(true);
            }
        }
    }
}


