# graphql-to-skills

Convert GraphQL Schema into Agent Skills format for context-efficient AI agents.

AI agents often need domain-specific knowledge to complete tasks. Rather than writing custom prompts or building MCP tools from scratch, leveraging existing GraphQL schema documentation is a practical approach.

However, feeding raw GraphQL schemas to agents has limitations:
- Complex schemas can exceed LLM context limits
- Even when they fit, loading the entire schema for every request wastes valuable context

**Agent Skills** solves this by structuring documentation for on-demand reading. Agents load only what they need - starting with an overview, then drilling into specific queries, mutations, types, inputs, or enums.

Inspired by [openapi-to-skills](https://github.com/neutree-ai/openapi-to-skills).

## Features

- **Semantic structure** - Output organized by queries, mutations, types, inputs, and enums
- **On-demand loading** - Agents only load relevant sections
- **Type linking** - Automatic cross-references between related types
- **CLI and Programmatic API** - Use via command line or integrate into your build pipeline

## Installation

```bash
npm install -g graphql-to-skills

# or use npx
npx graphql-to-skills ./schema.graphql -o ./output
```

## Usage

### CLI

```bash
# Basic usage
graphql-to-skills ./schema.graphql -o ./output

# With options
graphql-to-skills ./schema.graphql \
  -o ./output \
  -n "my-api" \
  -d "My GraphQL API description" \
  --force
```

### Options

| Option | Alias | Description |
|--------|-------|-------------|
| `--output` | `-o` | Output directory (default: ./output) |
| `--name` | `-n` | Skill name (default: derived from filename) |
| `--description` | `-d` | Skill description |
| `--force` | `-f` | Overwrite existing output directory |
| `--quiet` | `-q` | Suppress output except errors |

### Programmatic API

```typescript
import { parseSchema, generateSkills } from 'graphql-to-skills';

// Parse schema
const schema = await parseSchema('./schema.graphql');

// Generate skills
await generateSkills(schema, {
  outputDir: './output',
  skillName: 'my-api',
  description: 'My GraphQL API',
});
```

## Output Structure

```
{skill-name}/
├── SKILL.md                    # Entry point with API overview
└── references/
    ├── queries.md              # All available queries
    ├── mutations.md            # All available mutations
    ├── operations/             # Individual operation details
    │   ├── query-{name}.md
    │   └── mutation-{name}.md
    ├── types/                  # Object type definitions
    ├── inputs/                 # Input type definitions
    └── enums/                  # Enum definitions
```

## Example

Input GraphQL schema:

```graphql
type Query {
  """Get all todos"""
  todos(completed: Boolean): [Todo!]!
  
  """Get a single todo by ID"""
  todo(id: ID!): Todo
}

type Mutation {
  """Create a new todo"""
  createTodo(input: CreateTodoInput!): Todo!
}

type Todo {
  id: ID!
  title: String!
  completed: Boolean!
  priority: Priority!
}

input CreateTodoInput {
  title: String!
  description: String
  priority: Priority = MEDIUM
}

enum Priority {
  LOW
  MEDIUM
  HIGH
}
```

Generated SKILL.md:

```markdown
---
name: my-api
description: My GraphQL API. Use when working with this GraphQL API.
---

# my-api

My GraphQL API

## How to Use This Skill

This GraphQL API documentation is split into multiple files for on-demand loading.

**Directory structure:**
```
references/
├── queries.md       # All available queries
├── mutations.md     # All available mutations
├── types/           # Object type definitions
├── inputs/          # Input type definitions
└── enums/           # Enum definitions
```

## Queries (2)

- **todos** → `[Todo]!` - Get all todos
- **todo** → `Todo` - Get a single todo by ID

## Mutations (1)

- **createTodo** → `Todo!` - Create a new todo

## Types (1)

- [Todo](./references/types/todo.md)

## Inputs (1)

- [CreateTodoInput](./references/inputs/createtodoinput.md)

## Enums (1)

- [Priority](./references/enums/priority.md)
```

See the [examples](./examples/) directory for a complete example.

## How It Works

1. **Parse** - The tool parses your GraphQL schema using the standard GraphQL AST parser
2. **Extract** - It extracts queries, mutations, types, inputs, and enums with their descriptions
3. **Generate** - It generates markdown files organized for easy navigation:
   - `queries.md` - Index of all queries with summaries
   - `mutations.md` - Index of all mutations with summaries
   - Individual operation files with full details
   - Type/Input/Enum definition files with related type links

## License

MIT
