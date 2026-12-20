# StockPro - Inventory and Warehouse Management System

React + TypeScript + Vite + Tailwind CSS frontend for StockPro Sdn. Bhd. It runs on mock data by default and is prepared for a Java Spring Boot REST API (Oracle DB / JDBC behind it). No backend code or database credentials live in this project.

## Installation

Requires Node.js 20+ and pnpm.

```bash
pnpm install
cp .env.example .env   # optional; defaults to mock mode
```

## Development server

```bash
pnpm dev
```

## Build and checks

```bash
pnpm build                # production build into dist/
pnpm preview              # serve the production build
npx tsc --noEmit          # TypeScript check
```

## Configuration

| Variable            | Default                 | Meaning                                      |
| ------------------- | ----------------------- | -------------------------------------------- |
| `VITE_API_MODE`     | `mock`                  | `mock` = localStorage data, `real` = REST API |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Base URL of the Spring Boot API              |

Restart the dev server after changing `.env`. In mock mode, clear the `stockpro.*` localStorage keys to reset sample data.

## Project structure

```text
src/
  components/   Sidebar, Header, ProductTable, StatusBadge, modals, StockMovementForm, shared ui
  context/      InventoryContext - single shared inventory/transaction state (talks only to the API service)
  layouts/      MainLayout
  pages/        Dashboard, Products, StockIn, StockOut, LowStock, TransactionHistory
  services/     api.ts - the only module that fetches or persists data
  types/        inventory.ts - Product, StockTransaction, StockMovementRequest, status helpers
  utils/        validation.ts - whole-number and Java int range validation
  data/         mockData.ts - sample products and transactions
```

## API integration guide

All data access goes through `src/services/api.ts`. In real mode every call uses `fetch` against `VITE_API_BASE_URL`, errors are shown to the user, and there is **no silent fallback to mock data**. The backend is the source of truth for quantities, validation and transaction creation; the frontend reloads products and transactions after each successful write.

| Method | Endpoint                                   | Used for                                               |
| ------ | ------------------------------------------ | ------------------------------------------------------ |
| GET    | `/api/products`                            | Product list                                           |
| GET    | `/api/products/{productCode}`              | Product Management "Exact product code" search         |
| GET    | `/api/products/search?description={text}`  | Product Management "Description" search                |
| POST   | `/api/products`                            | Add product (body: `Product`)                          |
| PUT    | `/api/products/{productCode}`              | Edit name, description, minimum level                  |
| POST   | `/api/stock/in`                            | Body `StockMovementRequest`, returns `StockTransaction` |
| POST   | `/api/stock/out`                           | Body `StockMovementRequest`, returns `StockTransaction` |
| GET    | `/api/products/low-stock`                  | Low-stock products (also implemented in the service)   |
| GET    | `/api/transactions`                        | Stock movement history                                 |

Notes for the Java side:

- JSON uses camelCase matching the TypeScript interfaces. `transactionDate` is an ISO-8601 string.
- Errors should return a non-2xx status with `{ "message": "..." }`; the message is displayed. Return 404 for an unknown product code so the exact-code search shows "no results".
- Allow CORS from the Vite origin (e.g. `http://localhost:5173`).
- Quantities are validated in the UI to 0 - 2,147,483,647 (Java `int`); the backend should enforce this too.
- Low stock means `quantity == 0` or `quantity < minStockLevel`; shortage is `max(0, minStockLevel - quantity)`.
- Historical transactions keep the product name recorded at the time and are never edited when a product is renamed.
- The sidebar shows API status from real request outcomes (checking / reachable / unreachable), not just from the mode setting.
- If a stock operation succeeds but the follow-up refresh fails, the UI warns the user, blocks further stock submissions, and offers "Refresh data" without re-sending the operation.
