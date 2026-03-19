# Requirements Verification Questions

Please answer the following questions to help clarify the requirements for the table order service.

## Question 1
What frontend framework should be used for the customer and admin interfaces?

A) React (with TypeScript)
B) Vue.js (with TypeScript)
C) Next.js (React-based, with TypeScript)
D) Plain HTML/CSS/JavaScript (no framework)
E) Other (please describe after [Answer]: tag below)

[Answer]: A

## Question 2
What backend technology should be used for the server system?

A) Node.js with Express (TypeScript)
B) Node.js with NestJS (TypeScript)
C) Python with FastAPI
D) Java with Spring Boot
E) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 3
What database should be used for data storage?

A) PostgreSQL (relational)
B) MySQL (relational)
C) MongoDB (NoSQL document)
D) SQLite (lightweight relational)
E) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 4
How should the system be deployed?

A) Cloud deployment (AWS, Azure, GCP)
B) Local server / on-premises
C) Docker containers (local or cloud)
D) Development only (local development environment, no deployment planning needed)
E) Other (please describe after [Answer]: tag below)

[Answer]: E - Docker containers + Cloud deployment (combination of A and C)

## Question 5
Is multi-store (multiple restaurants) support needed in this MVP?

A) Yes - a single system should support multiple stores with separate data
B) No - this MVP is for a single store only
C) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 6
How should menu images be handled?

A) URL references only (images hosted externally, just store the URL)
B) File upload to local server storage
C) File upload to cloud storage (S3, etc.)
D) No images needed for MVP (text-only menu)
E) Other (please describe after [Answer]: tag below)

[Answer]: C

## Question 7
What level of concurrent users should the system handle in MVP?

A) Small scale (1 store, up to 20 tables, ~50 concurrent users)
B) Medium scale (1-5 stores, up to 50 tables per store, ~200 concurrent users)
C) Performance is not a concern for MVP (focus on functionality first)
D) Other (please describe after [Answer]: tag below)

[Answer]: D - Approximately 10 concurrent users (very small scale)

## Question 8
Should the customer and admin interfaces be separate applications or a single application with different routes?

A) Separate applications (e.g., customer-app and admin-app)
B) Single application with route-based separation (e.g., /customer/*, /admin/*)
C) No preference - decide based on best practices
D) Other (please describe after [Answer]: tag below)

[Answer]: B

## Question 9
For the admin initial store setup, how should the first admin account be created?

A) Seed data - pre-configured admin account in the database
B) Registration page - first user to register becomes admin
C) CLI command to create initial admin
D) Other (please describe after [Answer]: tag below)

[Answer]: A (AI recommended - simplest for MVP with Docker deployment)

## Question 10: Security Extensions
Should security extension rules be enforced for this project?

A) Yes - enforce all SECURITY rules as blocking constraints (recommended for production-grade applications)
B) No - skip all SECURITY rules (suitable for PoCs, prototypes, and experimental projects)
C) Other (please describe after [Answer]: tag below)

[Answer]: B
