import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const textReportPath = process.argv[2] ?? path.join(root, 'coverage', 'coverage-text.txt');
const outputMdPath = path.join(root, 'coverage', 'coverage-gaps.md');
const MARKER = '<!-- coverage-gaps-comment -->';

const raw = await readFile(textReportPath, 'utf8');
const lines = raw.split(/\r?\n/);

// Locate the Vitest v8 coverage table borders (---|...|---)
const borderRegex = /^-+\|[-|]+$/;
const borderIndices = [];
for (let i = 0; i < lines.length; i++) {
  if (borderRegex.test(lines[i].trim())) {
    borderIndices.push(i);
  }
}

let hasGaps = false;
let markdown = `${MARKER}\n`;

if (borderIndices.length >= 3) {
  const topBorder = borderIndices[0];
  const headerLine = lines[topBorder + 1];
  const midBorder = borderIndices[1];
  const bottomBorder = borderIndices[borderIndices.length - 1];
  const bodyLines = lines.slice(midBorder + 1, bottomBorder);

  const keptGroups = [];
  let currentDir = null;
  let currentDirFiles = [];

  const flushDir = () => {
    if (currentDirFiles.length > 0) {
      if (currentDir) {
        keptGroups.push(currentDir);
      }
      keptGroups.push(...currentDirFiles);
    }
    currentDir = null;
    currentDirFiles = [];
  };

  for (const line of bodyLines) {
    const parts = line.split('|');
    if (parts.length < 6) {
      continue;
    }

    const [nameCol, stmtsCol, branchCol, funcsCol, linesCol] = parts;
    const trimmedName = nameCol.trim();

    if (trimmedName === 'All files') {
      continue;
    }

    const isFileRow = /\.\w+$/.test(trimmedName);
    if (!isFileRow) {
      flushDir();
      currentDir = line;
      continue;
    }

    const isFullCoverage = [stmtsCol, branchCol, funcsCol, linesCol].every((col) => Number(col.trim()) === 100);
    if (!isFullCoverage) {
      currentDirFiles.push(line);
    }
  }
  flushDir();

  hasGaps = keptGroups.length > 0;

  if (hasGaps) {
    const filteredTable = [lines[topBorder], headerLine, lines[midBorder], ...keptGroups, lines[bottomBorder]].join(
      '\n'
    );
    markdown += `### Coverage Gaps (< 100%)\n\n\`\`\`text\n${filteredTable}\n\`\`\`\n`;
    console.log(`::warning::Some files have less than 100% test coverage.`);
  } else {
    markdown += '### Coverage Report\n\nAll covered files are at 100% coverage.\n';
    console.log('All covered files are at 100% coverage.');
  }
} else {
  markdown += '### Coverage Report\n\nCould not parse coverage table.\n';
}

await mkdir(path.dirname(outputMdPath), { recursive: true });
await writeFile(outputMdPath, markdown, 'utf8');

if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`, 'utf8');
}

if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `has_gaps=${hasGaps}\n`, 'utf8');
}
