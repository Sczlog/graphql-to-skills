---
name: todo-api
description: A simple Todo GraphQL API. Use when working with this GraphQL API.
---

# todo-api

A simple Todo GraphQL API

## How to Use This Skill

This GraphQL API documentation is split into multiple files for on-demand loading.

**Navigation flow:**
1. Find the operation you need in the tables below
2. Click on any operation name to see full details including arguments and related types

## Queries (3)

| Query | Return Type | Description |
|-------|-------------|-------------|
| [todos](./references/operations/query-todos.md) | `[Todo]!` | Get all todos |
| [todo](./references/operations/query-todo.md) | `Todo` | Get a single todo by ID |
| [searchTodos](./references/operations/query-searchtodos.md) | `[Todo]!` | Search todos by keyword |

## Mutations (4)

| Mutation | Return Type | Description |
|----------|-------------|-------------|
| [createTodo](./references/operations/mutation-createtodo.md) | `Todo!` | Create a new todo |
| [updateTodo](./references/operations/mutation-updatetodo.md) | `Todo!` | Update an existing todo |
| [deleteTodo](./references/operations/mutation-deletetodo.md) | `Boolean!` | Delete a todo |
| [toggleTodo](./references/operations/mutation-toggletodo.md) | `Todo!` | Toggle todo completion status |
