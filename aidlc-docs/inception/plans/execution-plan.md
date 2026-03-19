# Execution Plan (Revised)

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Yes - New customer ordering UI, admin management dashboard
- **Structural changes**: Yes - Full-stack application from scratch (React + FastAPI + MySQL)
- **Data model changes**: Yes - New database schema (stores, tables, menus, orders, sessions, secret combos, music requests)
- **API changes**: Yes - New REST API + SSE endpoints
- **NFR impact**: Low - Small scale (~10 users), basic security

### Risk Assessment
- **Risk Level**: Medium (new project with multiple interacting features)
- **Rollback Complexity**: Easy (greenfield, no existing system to break)
- **Testing Complexity**: Moderate (real-time SSE, session management, secret combo logic)

### User Stories Summary
- **18 stories** across 14 epics (Must: 11, Should: 3, Could: 4)
- **2 personas**: Customer (Kim), Admin (Park)
- **100% requirements coverage** (14/14 mapped)

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])

    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection<br/><b>COMPLETED</b>"]
        RA["Requirements Analysis<br/><b>COMPLETED</b>"]
        US["User Stories<br/><b>COMPLETED</b>"]
        WP["Workflow Planning<br/><b>COMPLETED</b>"]
        AD["Application Design<br/><b>COMPLETED</b>"]
        UG["Units Generation<br/><b>EXECUTE</b>"]
    end

    subgraph CONSTRUCTION["CONSTRUCTION PHASE"]
        FD["Functional Design<br/><b>EXECUTE (per-unit)</b>"]
        CG["Code Generation<br/><b>EXECUTE (per-unit)</b>"]
        BT["Build and Test<br/><b>EXECUTE</b>"]
    end

    Start --> WD
    WD --> RA
    RA --> US
    US --> WP
    WP --> AD
    AD --> UG
    UG --> FD
    FD --> CG
    CG --> BT
    BT --> End(["Complete"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style AD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style UG fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style INCEPTION fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style CONSTRUCTION fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

### Text Alternative
```
Phase 1: INCEPTION
  - Workspace Detection (COMPLETED)
  - Requirements Analysis (COMPLETED)
  - User Stories (COMPLETED) -- NEW
  - Workflow Planning (COMPLETED - revised)
  - Application Design (COMPLETED)
  - Units Generation (EXECUTE)

Phase 2: CONSTRUCTION
  - Functional Design (EXECUTE, per-unit)
  - Code Generation (EXECUTE, per-unit)
  - Build and Test (EXECUTE)

Phase 3: OPERATIONS
  - Operations (PLACEHOLDER)
```

## Phases to Execute

### INCEPTION PHASE
- [x] Workspace Detection (COMPLETED) - Greenfield project detected
- [x] Requirements Analysis (COMPLETED) - Standard depth, 14 functional requirements
- [x] User Stories (COMPLETED) - 18 stories, MoSCoW prioritized, detailed acceptance criteria
- [x] Workflow Planning (COMPLETED - revised) - Re-planned with User Stories context
- [x] Application Design (COMPLETED) - Components, services, API endpoints, dependencies defined
- [ ] Units Generation - EXECUTE
  - **Rationale**: 18 stories across multiple domains benefit from structured decomposition. MoSCoW priorities enable phased unit delivery (Must-first, then Should, then Could).

### Skipped INCEPTION Stages
- Reverse Engineering - SKIP (Greenfield project)

### CONSTRUCTION PHASE (per-unit)
- [ ] Functional Design - EXECUTE
  - **Rationale**: Data models, business rules (secret combo matching, session lifecycle, order status transitions), and API contracts need detailed design per unit. Acceptance criteria from stories provide clear validation targets.
- [ ] NFR Requirements - SKIP
  - **Rationale**: Small scale (~10 users), basic NFRs captured in requirements.
- [ ] NFR Design - SKIP
  - **Rationale**: NFR Requirements skipped.
- [ ] Infrastructure Design - SKIP
  - **Rationale**: Simple Docker + Cloud deployment, handled during code generation.
- [ ] Code Generation - EXECUTE (ALWAYS)
  - **Rationale**: Implementation of all features per unit.
- [ ] Build and Test - EXECUTE (ALWAYS)
  - **Rationale**: Build instructions, test plans, Docker configuration.

### OPERATIONS PHASE
- [ ] Operations - PLACEHOLDER

## Success Criteria
- **Primary Goal**: Working table order MVP covering all 11 Must stories, 3 Should stories, and 4 Could stories
- **Key Deliverables**:
  - React frontend (customer + admin routes)
  - FastAPI backend with REST API + SSE
  - MySQL database with seed data
  - Docker Compose configuration
  - S3 image upload integration
- **Quality Gates**:
  - All 18 user stories' acceptance criteria met
  - All API endpoints functional
  - SSE real-time updates working within 2 seconds
  - Secret combo detection logic correct
  - Docker containers build and run successfully
