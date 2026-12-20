# StockPro — Inventory and Warehouse Management System

StockPro is a web-based inventory management system for StockPro Sdn. Bhd., developed as a group project for CCS3202 Data Structures and Algorithms.

The system is designed to manage product information, track incoming and outgoing stock, identify low-stock products and maintain a history of stock movements.

## Main features

- Inventory dashboard with stock summaries and recent movements
- Add, view, edit and search products
- Record Stock In and Stock Out
- Identify low-stock and out-of-stock products
- View and filter transaction history

## Development status

The React frontend is available in mock-data mode. The Spring Boot project structure and initial JDBC classes have been prepared. The Java inventory algorithms, REST endpoints, Oracle schema and full system integration are still under development.

## Technologies

| Component | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Java 21, Spring Boot 4.2.1 |
| Build tools | pnpm, Maven Wrapper |
| Communication | REST API (HTTP and JSON) |
| Data structures | HashMap, ArrayList |
| Database | Oracle Database |
| Database connectivity | JDBC |
| Version control | Git and GitHub |

## System architecture

```text
React frontend
      |
      | REST API (HTTP / JSON)
      v
Spring Boot backend
      |
      | InventoryManager
      | HashMap + ArrayList
      v
JDBC database layer
      |
      v
Oracle Database
```

The planned backend loads products into a HashMap using product codes as keys and stock transactions into an ArrayList. Oracle Database provides permanent storage. Read operations use the in-memory structures, while write operations must be validated and persisted successfully before the corresponding in-memory state is updated.

## Repository structure

```text
CCS3202-StockProManagementSystem/
├── backend/
│   ├── .mvn/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/stockpro/
│   │   │   └── resources/
│   │   └── test/
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── pom.xml
│   └── README.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   ├── pnpm-lock.yaml
│   └── vite.config.ts
├── .gitignore
└── README.md
```

## Run the frontend

Use Node.js 22 (preferably 22.12 or later) and pnpm. From the repository root:

```bash
cd frontend
pnpm install
pnpm dev
```

Open http://localhost:8443 in a browser. The frontend uses mock data by default and does not require the Java backend or Oracle Database to demonstrate its interface.

To configure the frontend, create a local `frontend/.env` file:

```dotenv
VITE_API_MODE=mock
VITE_API_BASE_URL=http://localhost:8080
```

The repository's environment template should be named `.env.example` (including the leading dot). Copy it to `.env` when needed. Use `VITE_API_MODE=real` only after the backend API is ready. Restart Vite after changing the configuration. Mock data is stored in browser localStorage; clear the `stockpro.*` keys to reset the sample data.

Optional checks, from the frontend directory:

```bash
pnpm exec tsc --noEmit
pnpm build
```

## Run the backend

Java 21 and the included Maven Wrapper are required. See the [backend README](backend/README.md) for setup, planned database configuration and the API contract.

The backend is not yet runnable end to end because several Java classes remain placeholders. The planned API base URL is http://localhost:8080.

## Group responsibilities

| Member | Responsibility |
| --- | --- |
| Megat | Project coordination, React frontend and documentation |
| Amirrul | Inventory logic, data structures and Java models |
| Ayman | Spring Boot, REST API and frontend-backend integration |
| Ahza | Oracle Database design, SQL and JDBC connectivity |

## Collaboration

Work on separate branches, review changes through pull requests and merge approved changes into `main`. Pull the latest changes before starting new work.

Keep real database credentials and local configuration out of Git. Commit only example configuration containing placeholders.
