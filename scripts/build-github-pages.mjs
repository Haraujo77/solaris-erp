#!/usr/bin/env node
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const apiDir = path.join(root, "src/app/api");
const apiBackup = path.join(root, "src/app/_api_disabled");

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd: root, stdio: "inherit", env: process.env });
}

function stripForceDynamic(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) stripForceDynamic(full);
    else if (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts")) {
      let content = fs.readFileSync(full, "utf8");
      const next = content.replace(
        /export const dynamic = ["']force-dynamic["'];\n?/g,
        ""
      );
      if (next !== content) fs.writeFileSync(full, next);
    }
  }
}

process.env.GITHUB_PAGES = "true";
process.env.GITHUB_PAGES_REPO = process.env.GITHUB_PAGES_REPO || "solaris-erp";
process.env.DATABASE_URL = process.env.DATABASE_URL || "file:./prisma/dev.db";

let apiMoved = false;
if (fs.existsSync(apiDir)) {
  fs.renameSync(apiDir, apiBackup);
  apiMoved = true;
}

try {
  stripForceDynamic(path.join(root, "src/app"));
  run("npx prisma generate");
  run(
    'node -e "require(\'fs\').writeFileSync(\'src/generated/prisma/index.ts\', \'export * from \\"./client\\";\\n\')"'
  );
  run("npx prisma db push");
  run("npx tsx prisma/seed.ts");
  run("npx next build");
  console.log("\n✓ Build estático em ./out");
} finally {
  if (apiMoved && fs.existsSync(apiBackup)) {
    fs.renameSync(apiBackup, apiDir);
  }
}
