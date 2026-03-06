# Todo

**Type:** Object

A todo item

## Fields

| Name | Type | Description |
|------|------|-------------|
| `id` | `ID!` | Unique identifier |
| `title` | `String!` | Todo title |
| `description` | `String` | Todo description |
| `completed` | `Boolean!` | Whether the todo is completed |
| `priority` | `Priority!` | Priority level |
| `createdAt` | `String!` | Creation timestamp |
| `updatedAt` | `String!` | Last update timestamp |
| `tags` | `[Tag]!` | Associated tags |

## Related Types

- [Priority](./priority.md)
- [Tag](./tag.md)
