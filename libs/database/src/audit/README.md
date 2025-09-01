# Audit Module

This module provides automatic auditing functionality for entities in the application. It automatically sets the `createdBy` and `updatedBy` fields on entities that extend the `BaseEntity` class.

## Features

- Automatically sets `createdBy` and `updatedBy` fields on entity creation and update
- Uses the current user ID from the JWT token
- Works with any entity that extends the `BaseEntity` class
- No manual intervention required in service methods

## How It Works

The audit module consists of three main components:

1. **BaseEntity**: An abstract class that provides common fields for all entities, including `createdBy` and `updatedBy`.
2. **AuditService**: A service that provides the current user ID from the request context.
3. **AuditSubscriber**: A TypeORM subscriber that automatically sets the audit fields on entity creation and update.

## Usage

To use the audit functionality, simply:

1. Make sure your entity extends the `BaseEntity` class:

```typescript
import { Entity, Column } from 'typeorm';
import { BaseEntity } from '@entities/base.entity';

@Entity('your_table')
export class YourEntity extends BaseEntity {
  // Your entity fields
}
```

2. The `createdBy` and `updatedBy` fields will be automatically set when the entity is created or updated.

## Manual Usage

If you need to manually set the audit fields (e.g., in a migration or a script), you can use the utility functions in `@common/utils/entity-helpers.ts`:

```typescript
import { setCreatedBy, setUpdatedBy } from '@common/utils/entity-helpers';

// Set createdBy and updatedBy for a new entity
const entity = new YourEntity();
setCreatedBy(entity, userId);

// Set only updatedBy for an existing entity
setUpdatedBy(entity, userId);
```

## Implementation Details

The audit functionality is implemented using TypeORM's entity subscribers. When an entity is created or updated, the subscriber intercepts the operation and sets the appropriate fields.

The current user ID is obtained from the request context, which is populated by the JWT authentication middleware.

## Comparison with Spring Boot

This implementation is similar to Spring Boot's `@CreatedBy` and `@LastModifiedBy` annotations, but uses TypeORM's entity subscribers instead of annotations.

The Spring Boot implementation uses:
- `@CreatedBy` and `@LastModifiedBy` annotations on entity fields
- `AuditorAware<String>` interface to provide the current user ID
- `@EnableJpaAuditing` annotation to enable auditing

The NestJS implementation uses:
- TypeORM entity subscribers to intercept entity operations
- A request-scoped service to provide the current user ID
- A module to configure the audit functionality
