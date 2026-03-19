# Functional Design Plan - Unit 1: Core MVP

## Scope
All Must stories (15): Auth, Menu, Cart, Order, SSE, Table Management, Menu Management

## Plan Checklist

### 1. Domain Entities
- [x] Define all database entities with fields, types, relationships
- [x] Define entity lifecycle states

### 2. Business Logic
- [x] Auth flows (admin login, table login, JWT lifecycle)
- [x] Order lifecycle (create, status transition, delete, archive)
- [x] Table session lifecycle (create, active, complete)
- [x] Menu CRUD with image upload

### 3. Business Rules
- [x] Validation rules per entity
- [x] Status transition rules
- [x] Rate limiting rules
- [x] Session management rules

### 4. Frontend Components
- [x] Component hierarchy and props
- [x] State management approach
- [x] API integration points
