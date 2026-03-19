# Application Design Plan

## Design Scope
Greenfield full-stack table order service: React (TypeScript) + FastAPI (Python) + MySQL

## Plan Checklist

### 1. Component Identification
- [x] Identify frontend components (Customer UI, Admin UI)
- [x] Identify backend components (API routers, services, models, schemas)
- [x] Identify data layer components (database models, repositories)
- [x] Identify cross-cutting components (auth, SSE, S3 upload)

### 2. Component Methods Definition
- [x] Define API endpoint signatures per router
- [x] Define service layer method signatures
- [x] Define repository/data access method signatures

### 3. Service Layer Design
- [x] Define service orchestration patterns
- [x] Define service responsibilities and boundaries
- [x] Define inter-service communication (SSE event flow)

### 4. Component Dependency Mapping
- [x] Map frontend-to-backend dependencies (API calls)
- [x] Map backend internal dependencies (router -> service -> repository)
- [x] Map external dependencies (MySQL, S3, JWT)

### 5. Generate Artifacts
- [x] Generate components.md
- [x] Generate component-methods.md
- [x] Generate services.md
- [x] Generate component-dependency.md
- [x] Generate application-design.md (consolidated)
- [x] Validate design completeness and consistency
