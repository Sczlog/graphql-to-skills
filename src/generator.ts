import * as fs from 'fs-extra';
import * as path from 'path';
import { ParsedSchema, QueryField, MutationField, TypeDefinition, InputDefinition, EnumDefinition } from './parser';

export interface GeneratorOptions {
  outputDir: string;
  skillName: string;
  description?: string;
}

/**
 * 格式化类型字符串
 */
function formatType(typeName: string, isList: boolean, isNonNull: boolean): string {
  let result = typeName;
  if (isList) {
    result = `[${result}]`;
  }
  if (isNonNull) {
    result = `${result}!`;
  }
  return result;
}

/**
 * 生成单个 Query 详情文件
 */
function generateQueryDetail(query: QueryField): string {
  const lines: string[] = [
    `# query ${query.name}`,
    '',
    '**Type:** Query',
    '',
  ];

  if (query.description) {
    lines.push(query.description);
    lines.push('');
  }

  // Arguments
  if (query.args.length > 0) {
    lines.push('## Arguments');
    lines.push('');
    lines.push('| Name | Type | Description |');
    lines.push('|------|------|-------------|');
    for (const arg of query.args) {
      const argType = formatType(arg.type, arg.isList, arg.isNonNull);
      const argDesc = arg.description || '';
      lines.push(`| \`${arg.name}\` | \`${argType}\` | ${argDesc} |`);
    }
    lines.push('');
  }

  // Return type
  const returnType = formatType(query.returnType, query.isList, query.isNonNull);
  lines.push('## Returns');
  lines.push('');
  lines.push(`\`${returnType}\``);
  lines.push('');

  // Related types
  const relatedTypes = new Set<string>();
  if (!['String', 'Int', 'Float', 'Boolean', 'ID'].includes(query.returnType)) {
    relatedTypes.add(query.returnType);
  }
  for (const arg of query.args) {
    if (!['String', 'Int', 'Float', 'Boolean', 'ID'].includes(arg.type)) {
      relatedTypes.add(arg.type);
    }
  }

  if (relatedTypes.size > 0) {
    lines.push('## Related Types');
    lines.push('');
    for (const typeName of relatedTypes) {
      lines.push(`- [${typeName}](../types/${typeName.toLowerCase()}.md)`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 生成单个 Mutation 详情文件
 */
function generateMutationDetail(mutation: MutationField): string {
  const lines: string[] = [
    `# mutation ${mutation.name}`,
    '',
    '**Type:** Mutation',
    '',
  ];

  if (mutation.description) {
    lines.push(mutation.description);
    lines.push('');
  }

  // Arguments
  if (mutation.args.length > 0) {
    lines.push('## Arguments');
    lines.push('');
    lines.push('| Name | Type | Description |');
    lines.push('|------|------|-------------|');
    for (const arg of mutation.args) {
      const argType = formatType(arg.type, arg.isList, arg.isNonNull);
      const argDesc = arg.description || '';
      lines.push(`| \`${arg.name}\` | \`${argType}\` | ${argDesc} |`);
    }
    lines.push('');
  }

  // Return type
  const returnType = formatType(mutation.returnType, mutation.isList, mutation.isNonNull);
  lines.push('## Returns');
  lines.push('');
  lines.push(`\`${returnType}\``);
  lines.push('');

  // Related types
  const relatedTypes = new Set<string>();
  if (!['String', 'Int', 'Float', 'Boolean', 'ID'].includes(mutation.returnType)) {
    relatedTypes.add(mutation.returnType);
  }
  for (const arg of mutation.args) {
    if (!['String', 'Int', 'Float', 'Boolean', 'ID'].includes(arg.type)) {
      relatedTypes.add(arg.type);
    }
  }

  if (relatedTypes.size > 0) {
    lines.push('## Related Types');
    lines.push('');
    for (const typeName of relatedTypes) {
      lines.push(`- [${typeName}](../types/${typeName.toLowerCase()}.md)`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 生成 Type 文件
 */
function generateType(type: TypeDefinition): string {
  const lines: string[] = [
    `# ${type.name}`,
    '',
    '**Type:** Object',
    '',
  ];

  if (type.description) {
    lines.push(type.description);
    lines.push('');
  }

  lines.push('## Fields');
  lines.push('');
  lines.push('| Name | Type | Description |');
  lines.push('|------|------|-------------|');

  for (const field of type.fields) {
    const fieldType = formatType(field.type, field.isList, field.isNonNull);
    const fieldDesc = field.description || '';
    lines.push(`| \`${field.name}\` | \`${fieldType}\` | ${fieldDesc} |`);
  }

  lines.push('');

  // Related types
  const relatedTypes = new Set<string>();
  for (const field of type.fields) {
    if (!['String', 'Int', 'Float', 'Boolean', 'ID'].includes(field.type)) {
      relatedTypes.add(field.type);
    }
  }

  if (relatedTypes.size > 0) {
    lines.push('## Related Types');
    lines.push('');
    for (const typeName of relatedTypes) {
      lines.push(`- [${typeName}](./${typeName.toLowerCase()}.md)`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 生成 Input 文件
 */
function generateInput(input: InputDefinition): string {
  const lines: string[] = [
    `# ${input.name}`,
    '',
    '**Type:** Input',
    '',
  ];

  if (input.description) {
    lines.push(input.description);
    lines.push('');
  }

  lines.push('## Fields');
  lines.push('');
  lines.push('| Name | Type | Description |');
  lines.push('|------|------|-------------|');

  for (const field of input.fields) {
    const fieldType = formatType(field.type, field.isList, field.isNonNull);
    const fieldDesc = field.description || '';
    lines.push(`| \`${field.name}\` | \`${fieldType}\` | ${fieldDesc} |`);
  }

  lines.push('');

  // Related types
  const relatedTypes = new Set<string>();
  for (const field of input.fields) {
    if (!['String', 'Int', 'Float', 'Boolean', 'ID'].includes(field.type)) {
      relatedTypes.add(field.type);
    }
  }

  if (relatedTypes.size > 0) {
    lines.push('## Related Types');
    lines.push('');
    for (const typeName of relatedTypes) {
      lines.push(`- [${typeName}](../types/${typeName.toLowerCase()}.md)`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 生成 Enum 文件
 */
function generateEnum(enumDef: EnumDefinition): string {
  const lines: string[] = [
    `# ${enumDef.name}`,
    '',
    '**Type:** Enum',
    '',
  ];

  if (enumDef.description) {
    lines.push(enumDef.description);
    lines.push('');
  }

  lines.push('## Values');
  lines.push('');
  lines.push('| Value | Description |');
  lines.push('|-------|-------------|');

  for (const value of enumDef.values) {
    const valueDesc = value.description || '';
    lines.push(`| \`${value.name}\` | ${valueDesc} |`);
  }

  lines.push('');

  return lines.join('\n');
}

/**
 * 生成 SKILL.md 主入口文件
 */
function generateSkillMd(schema: ParsedSchema, options: GeneratorOptions): string {
  const lines: string[] = [
    '---',
    `name: ${options.skillName}`,
    `description: ${options.description || 'GraphQL API documentation'}. Use when working with this GraphQL API.`,
    '---',
    '',
    `# ${options.skillName}`,
    '',
    options.description || 'GraphQL API documentation.',
    '',
    '## How to Use This Skill',
    '',
    'This GraphQL API documentation is split into multiple files for on-demand loading.',
    '',
    '**Navigation flow:**',
    '1. Find the operation you need in the tables below',
    '2. Click on any operation name to see full details including arguments and related types',
    '',
  ];

  // Queries summary - 显示全部，链接到 operation 文件
  if (schema.queries.length > 0) {
    lines.push(`## Queries (${schema.queries.length})`);
    lines.push('');
    lines.push('| Query | Return Type | Description |');
    lines.push('|-------|-------------|-------------|');
    
    for (const query of schema.queries) {
      const returnType = formatType(query.returnType, query.isList, query.isNonNull);
      const description = query.description?.split('\n')[0] || '';
      const link = `./references/operations/query-${query.name.toLowerCase()}.md`;
      lines.push(`| [${query.name}](${link}) | \`${returnType}\` | ${description} |`);
    }
    lines.push('');
  }

  // Mutations summary - 显示全部，链接到 operation 文件
  if (schema.mutations.length > 0) {
    lines.push(`## Mutations (${schema.mutations.length})`);
    lines.push('');
    lines.push('| Mutation | Return Type | Description |');
    lines.push('|----------|-------------|-------------|');
    
    for (const mutation of schema.mutations) {
      const returnType = formatType(mutation.returnType, mutation.isList, mutation.isNonNull);
      const description = mutation.description?.split('\n')[0] || '';
      const link = `./references/operations/mutation-${mutation.name.toLowerCase()}.md`;
      lines.push(`| [${mutation.name}](${link}) | \`${returnType}\` | ${description} |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * 生成所有文件
 */
export async function generateSkills(schema: ParsedSchema, options: GeneratorOptions): Promise<void> {
  const { outputDir } = options;

  // 创建目录结构
  await fs.ensureDir(path.join(outputDir, 'references', 'operations'));
  await fs.ensureDir(path.join(outputDir, 'references', 'types'));
  await fs.ensureDir(path.join(outputDir, 'references', 'inputs'));
  await fs.ensureDir(path.join(outputDir, 'references', 'enums'));

  // 生成 SKILL.md
  const skillMd = generateSkillMd(schema, options);
  await fs.writeFile(path.join(outputDir, 'SKILL.md'), skillMd);

  // 生成单个 Query 详情文件
  for (const query of schema.queries) {
    const queryDetail = generateQueryDetail(query);
    await fs.writeFile(
      path.join(outputDir, 'references', 'operations', `query-${query.name.toLowerCase()}.md`),
      queryDetail
    );
  }

  // 生成单个 Mutation 详情文件
  for (const mutation of schema.mutations) {
    const mutationDetail = generateMutationDetail(mutation);
    await fs.writeFile(
      path.join(outputDir, 'references', 'operations', `mutation-${mutation.name.toLowerCase()}.md`),
      mutationDetail
    );
  }

  // 生成 Types 文件
  for (const type of schema.types) {
    const typeContent = generateType(type);
    await fs.writeFile(
      path.join(outputDir, 'references', 'types', `${type.name.toLowerCase()}.md`),
      typeContent
    );
  }

  // 生成 Inputs 文件
  for (const input of schema.inputs) {
    const inputContent = generateInput(input);
    await fs.writeFile(
      path.join(outputDir, 'references', 'inputs', `${input.name.toLowerCase()}.md`),
      inputContent
    );
  }

  // 生成 Enums 文件
  for (const enumDef of schema.enums) {
    const enumContent = generateEnum(enumDef);
    await fs.writeFile(
      path.join(outputDir, 'references', 'enums', `${enumDef.name.toLowerCase()}.md`),
      enumContent
    );
  }
}
