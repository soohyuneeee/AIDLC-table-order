# Unit of Work Dependencies

## Dependency Matrix

| Unit | Depends On | Dependency Type |
|---|---|---|
| Unit 1: Core MVP | None | Foundation - must be built first |
| Unit 2: Enhancements | Unit 1 | Extends existing models, routers, and UI |
| Unit 3: Fun Features | Unit 1 | Adds new models, routers, and UI; uses SSE from Unit 1 |

## Development Sequence

```
Unit 1 (Core MVP)
  |
  +---> Unit 2 (Enhancements)
  |
  +---> Unit 3 (Fun Features)
```

- **Unit 1 must complete first** - provides project structure, all core models, auth, SSE infrastructure
- **Unit 2 and Unit 3 are independent** of each other - can be built in either order after Unit 1
- Recommended order: Unit 1 -> Unit 2 -> Unit 3 (increasing complexity)

## Shared Components (defined in Unit 1, used by all)

| Component | Used By |
|---|---|
| Database setup + SQLAlchemy base | All units |
| JWT authentication middleware | All units |
| SSEService (event broadcasting) | Unit 1 (orders), Unit 3 (music) |
| S3 upload utility | Unit 1 (menu images) |
| React AuthProvider + SSEProvider | All units |
| React shared components (Loading, Error, Confirm) | All units |
| Docker Compose configuration | All units |

## Integration Points

| From | To | Integration |
|---|---|---|
| Unit 2 (StatsService) | Unit 1 (OrderService) | StatsService queries Order/OrderItem tables created in Unit 1 |
| Unit 2 (PastOrderHistory) | Unit 1 (OrderHistory) | Reads OrderHistory table populated by Unit 1's session complete flow |
| Unit 3 (ComboService) | Unit 1 (MenuItem) | Reads MenuItem table to validate combo configurations |
| Unit 3 (MusicService) | Unit 1 (SSEService) | Broadcasts music request events through existing SSE infrastructure |
| Unit 3 (SecretComboReveal) | Unit 1 (CartDrawer) | Combo check triggered by cart changes in Unit 1's cart component |
