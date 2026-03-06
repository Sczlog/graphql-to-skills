#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs-extra';
import * as path from 'path';
import { parseSchema } from './parser';
import { generateSkills } from './generator';

const program = new Command();

program
  .name('graphql-to-skills')
  .description('Convert GraphQL Schema into Agent Skills format')
  .version('1.0.0');

program
  .argument('<schema>', 'Path to GraphQL schema file (.graphql)')
  .option('-o, --output <dir>', 'Output directory', './output')
  .option('-n, --name <name>', 'Skill name (default: derived from filename)')
  .option('-d, --description <desc>', 'Skill description')
  .option('-f, --force', 'Overwrite existing output directory', false)
  .option('-q, --quiet', 'Suppress output except errors', false)
  .action(async (schemaPath: string, options) => {
    try {
      // 检查 schema 文件是否存在
      if (!await fs.pathExists(schemaPath)) {
        console.error(`Error: Schema file not found: ${schemaPath}`);
        process.exit(1);
      }

      // 确定输出目录
      const outputDir = path.resolve(options.output);

      // 检查输出目录是否已存在
      if (await fs.pathExists(outputDir)) {
        if (!options.force) {
          console.error(`Error: Output directory already exists: ${outputDir}`);
          console.error('Use --force to overwrite.');
          process.exit(1);
        }
        await fs.remove(outputDir);
      }

      // 确定 skill 名称
      const skillName = options.name || path.basename(schemaPath, '.graphql');

      if (!options.quiet) {
        console.log(`Parsing GraphQL schema: ${schemaPath}`);
      }

      // 解析 schema
      const schema = await parseSchema(schemaPath);

      if (!options.quiet) {
        console.log(`Found ${schema.queries.length} queries, ${schema.mutations.length} mutations, ${schema.types.length} types, ${schema.inputs.length} inputs, ${schema.enums.length} enums`);
      }

      // 生成 skills
      await generateSkills(schema, {
        outputDir,
        skillName,
        description: options.description,
      });

      if (!options.quiet) {
        console.log(`Skills generated successfully in: ${outputDir}`);
        console.log(`\nNext steps:`);
        console.log(`  1. Point your AI agent to read ${outputDir}/SKILL.md as the entry point`);
        console.log(`  2. The agent can navigate through the references/ directory for details`);
      }
    } catch (error) {
      console.error('Error:', error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  });

program.parse();
