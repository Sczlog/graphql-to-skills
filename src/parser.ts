import { parse, DocumentNode, ObjectTypeDefinitionNode, InputObjectTypeDefinitionNode, EnumTypeDefinitionNode, FieldDefinitionNode, InputValueDefinitionNode, TypeNode, StringValueNode, NamedTypeNode } from 'graphql';
import * as fs from 'fs-extra';

// 定义解析后的数据结构
export interface ParsedSchema {
  queries: QueryField[];
  mutations: MutationField[];
  types: TypeDefinition[];
  inputs: InputDefinition[];
  enums: EnumDefinition[];
  description?: string;
}

export interface QueryField {
  name: string;
  description?: string;
  args: Argument[];
  returnType: string;
  isList: boolean;
  isNonNull: boolean;
}

export interface MutationField {
  name: string;
  description?: string;
  args: Argument[];
  returnType: string;
  isList: boolean;
  isNonNull: boolean;
}

export interface Argument {
  name: string;
  type: string;
  description?: string;
  isNonNull: boolean;
  isList: boolean;
}

export interface TypeDefinition {
  name: string;
  description?: string;
  fields: Field[];
}

export interface Field {
  name: string;
  type: string;
  description?: string;
  isNonNull: boolean;
  isList: boolean;
}

export interface InputDefinition {
  name: string;
  description?: string;
  fields: InputField[];
}

export interface InputField {
  name: string;
  type: string;
  description?: string;
  isNonNull: boolean;
  isList: boolean;
  defaultValue?: string;
}

export interface EnumDefinition {
  name: string;
  description?: string;
  values: EnumValue[];
}

export interface EnumValue {
  name: string;
  description?: string;
}

/**
 * 解析类型节点，返回类型名称、是否非空、是否列表
 */
function parseTypeNode(typeNode: TypeNode): { name: string; isNonNull: boolean; isList: boolean } {
  let isNonNull = false;
  let isList = false;
  let currentNode = typeNode;

  // 处理 NonNullType
  if (currentNode.kind === 'NonNullType') {
    isNonNull = true;
    currentNode = currentNode.type;
  }

  // 处理 ListType
  if (currentNode.kind === 'ListType') {
    isList = true;
    currentNode = currentNode.type;
    // List 内部的类型可能也是 NonNull
    if (currentNode.kind === 'NonNullType') {
      currentNode = currentNode.type;
    }
  }

  // 获取最终 NamedType 的名称
  if (currentNode.kind === 'NamedType') {
    return { name: currentNode.name.value, isNonNull, isList };
  }

  throw new Error(`Unexpected type node kind: ${currentNode.kind}`);
}

/**
 * 获取描述字符串
 */
function getDescription(node: { description?: StringValueNode }): string | undefined {
  return node.description?.value;
}

/**
 * 解析参数
 */
function parseArguments(args: readonly InputValueDefinitionNode[]): Argument[] {
  return args.map(arg => {
    const typeInfo = parseTypeNode(arg.type);
    return {
      name: arg.name.value,
      type: typeInfo.name,
      description: getDescription(arg),
      isNonNull: typeInfo.isNonNull,
      isList: typeInfo.isList,
    };
  });
}

/**
 * 解析字段
 */
function parseFields(fields: readonly FieldDefinitionNode[]): Field[] {
  return fields.map(field => {
    const typeInfo = parseTypeNode(field.type);
    return {
      name: field.name.value,
      type: typeInfo.name,
      description: getDescription(field),
      isNonNull: typeInfo.isNonNull,
      isList: typeInfo.isList,
    };
  });
}

/**
 * 解析输入字段
 */
function parseInputFields(fields: readonly InputValueDefinitionNode[]): InputField[] {
  return fields.map(field => {
    const typeInfo = parseTypeNode(field.type);
    return {
      name: field.name.value,
      type: typeInfo.name,
      description: getDescription(field),
      isNonNull: typeInfo.isNonNull,
      isList: typeInfo.isList,
      defaultValue: field.defaultValue ? JSON.stringify(field.defaultValue) : undefined,
    };
  });
}

/**
 * 解析 GraphQL Schema 文件
 */
export async function parseSchema(schemaPath: string): Promise<ParsedSchema> {
  const content = await fs.readFile(schemaPath, 'utf-8');
  const document = parse(content);

  const result: ParsedSchema = {
    queries: [],
    mutations: [],
    types: [],
    inputs: [],
    enums: [],
  };

  for (const definition of document.definitions) {
    switch (definition.kind) {
      case 'ObjectTypeDefinition': {
        const typeName = definition.name.value;
        
        if (typeName === 'Query') {
          // 解析 Query 类型
          result.queries = (definition.fields || []).map(field => {
            const typeInfo = parseTypeNode(field.type);
            return {
              name: field.name.value,
              description: getDescription(field),
              args: parseArguments(field.arguments || []),
              returnType: typeInfo.name,
              isList: typeInfo.isList,
              isNonNull: typeInfo.isNonNull,
            };
          });
        } else if (typeName === 'Mutation') {
          // 解析 Mutation 类型
          result.mutations = (definition.fields || []).map(field => {
            const typeInfo = parseTypeNode(field.type);
            return {
              name: field.name.value,
              description: getDescription(field),
              args: parseArguments(field.arguments || []),
              returnType: typeInfo.name,
              isList: typeInfo.isList,
              isNonNull: typeInfo.isNonNull,
            };
          });
        } else {
          // 普通类型
          result.types.push({
            name: typeName,
            description: getDescription(definition),
            fields: parseFields(definition.fields || []),
          });
        }
        break;
      }

      case 'InputObjectTypeDefinition': {
        result.inputs.push({
          name: definition.name.value,
          description: getDescription(definition),
          fields: parseInputFields(definition.fields || []),
        });
        break;
      }

      case 'EnumTypeDefinition': {
        result.enums.push({
          name: definition.name.value,
          description: getDescription(definition),
          values: (definition.values || []).map(value => ({
            name: value.name.value,
            description: getDescription(value),
          })),
        });
        break;
      }
    }
  }

  return result;
}
