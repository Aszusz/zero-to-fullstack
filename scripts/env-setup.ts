import { createHash, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { chmod, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const envPath = fileURLToPath(new URL("../.env", import.meta.url));
const examplePath = fileURLToPath(new URL("../.env.example", import.meta.url));
const defaultDatabaseUrl = "postgres://postgres:postgres@localhost:5432";
const apiPortBase = 3000;
const webPortBase = 5173;
const testApiPortBase = 7000;
const testWebPortBase = 8000;
const portRange = 1000;

function parseEnvFile(contents: string): Map<string, string> {
  const values = new Map<string, string>();

  for (const line of contents.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!match) continue;

    const [, key, rawValue] = match;
    const value =
      rawValue.startsWith('"') && rawValue.endsWith('"')
        ? rawValue.slice(1, -1)
        : rawValue.startsWith("'") && rawValue.endsWith("'")
          ? rawValue.slice(1, -1)
          : rawValue.replace(/\s+#.*$/, "").trim();
    values.set(key, value);
  }

  return values;
}

function gitOutput(args: string[]): string {
  return execFileSync("git", args, { cwd: projectRoot, encoding: "utf8" }).trim();
}

function realPath(path: string): string {
  return resolve(path);
}

function listWorktrees(): string[] {
  try {
    const output = gitOutput(["worktree", "list", "--porcelain"]);
    const paths = output
      .split(/\r?\n/)
      .filter((line) => line.startsWith("worktree "))
      .map((line) => realPath(line.slice("worktree ".length)));
    return [...new Set([...paths, realPath(projectRoot)])];
  } catch {
    return [realPath(projectRoot)];
  }
}

function worktreeIdentity(path: string): string {
  const pathName = basename(path)
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);
  const slug = pathName || "worktree";
  const suffix = createHash("sha256").update(path).digest("hex").slice(0, 6);
  return `${slug}_${suffix}`;
}

function projectComposeName(mainRoot: string): string {
  const name = basename(mainRoot)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+/, "");
  return name || "zero-to-fullstack";
}

function portFromUrl(value: string | undefined): number | undefined {
  if (!value) return undefined;
  try {
    const port = new URL(value).port;
    return port ? Number(port) : undefined;
  } catch {
    return undefined;
  }
}

function configuredPort(
  values: Map<string, string>,
  key: string,
  urlKey?: string,
): number | undefined {
  const fromValue = Number(values.get(key));
  if (Number.isInteger(fromValue) && fromValue > 0 && fromValue <= 65535) return fromValue;
  return urlKey ? portFromUrl(values.get(urlKey)) : undefined;
}

async function readOptional(path: string): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

function choosePort(base: number, identity: string, used: Set<number>): number {
  const start = Number.parseInt(
    createHash("sha256").update(identity).digest("hex").slice(0, 8),
    16,
  );
  for (let offset = 0; offset < portRange; offset += 1) {
    const port = base + ((start + offset) % portRange);
    if (!used.has(port)) return port;
  }
  throw new Error(
    `Could not allocate an unused port in the range ${base}-${base + portRange - 1}.`,
  );
}

async function choosePorts(
  currentRoot: string,
  mainRoot: string,
  identity: string,
  worktrees: string[],
  currentValues: Map<string, string>,
  useCurrentPorts: boolean,
): Promise<{
  apiPort: number;
  webPort: number;
  testApiPort: number;
  testWebPort: number;
}> {
  const usedPorts = new Set<number>();

  for (const worktree of worktrees) {
    if (worktree === currentRoot) continue;

    const contents = await readOptional(resolve(worktree, ".env"));
    const values = contents ? parseEnvFile(contents) : new Map<string, string>();
    const ports = [
      configuredPort(values, "PORT", "BETTER_AUTH_URL"),
      configuredPort(values, "WEB_PORT", "WEB_ORIGIN"),
      configuredPort(values, "TEST_PORT"),
      configuredPort(values, "TEST_WEB_PORT"),
    ];
    for (const port of ports) if (port) usedPorts.add(port);

    if (worktree === mainRoot) {
      if (!ports[0]) usedPorts.add(apiPortBase);
      if (!ports[1]) usedPorts.add(webPortBase);
      if (!ports[2]) usedPorts.add(testApiPortBase);
      if (!ports[3]) usedPorts.add(testWebPortBase);
    }
  }

  const isMainWorktree = currentRoot === mainRoot;
  const existingPorts = useCurrentPorts
    ? [
        configuredPort(currentValues, "PORT", "BETTER_AUTH_URL"),
        configuredPort(currentValues, "WEB_PORT", "WEB_ORIGIN"),
        configuredPort(currentValues, "TEST_PORT"),
        configuredPort(currentValues, "TEST_WEB_PORT"),
      ]
    : [];
  const bases = [apiPortBase, webPortBase, testApiPortBase, testWebPortBase];
  const portNames = ["PORT", "WEB_PORT", "TEST_PORT", "TEST_WEB_PORT"];
  const ports: number[] = [];

  for (let index = 0; index < bases.length; index += 1) {
    const existingPort = existingPorts[index];
    const basePort = bases[index];
    const port =
      existingPort ??
      (isMainWorktree && !usedPorts.has(basePort)
        ? basePort
        : choosePort(basePort, `${identity}:${portNames[index]}`, usedPorts));
    if (usedPorts.has(port)) {
      throw new Error(`${portNames[index]} ${port} is already assigned to another worktree.`);
    }
    ports.push(port);
    usedPorts.add(port);
  }

  return {
    apiPort: ports[0],
    webPort: ports[1],
    testApiPort: ports[2],
    testWebPort: ports[3],
  };
}

function databaseName(databaseUrl: string): string {
  const url = new URL(databaseUrl);
  return decodeURIComponent(url.pathname.slice(1));
}

function withDatabaseName(databaseUrl: string, name: string): string {
  const url = new URL(databaseUrl);
  url.pathname = `/${name}`;
  return url.toString();
}

function replaceValue(contents: string, key: string, value: string): string {
  const pattern = new RegExp(`^[ \\t]*(?:export[ \\t]+)?${key}=[^\\r\\n]*`, "m");
  if (pattern.test(contents)) return contents.replace(pattern, `${key}=${value}`);
  return `${contents.trimEnd()}\n${key}=${value}\n`;
}

function setIfMissing(contents: string, key: string, value: string): string {
  const existing = parseEnvFile(contents).get(key)?.trim();
  return existing ? contents : replaceValue(contents, key, value);
}

function envKey(line: string): string | undefined {
  return /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line)?.[1];
}

function canonicalizeEnv(template: string, contents: string): string {
  const existingLines = new Map<string, string>();
  for (const line of contents.split(/\r?\n/)) {
    const key = envKey(line);
    if (key && key !== "SEED_USER_EMAIL") existingLines.set(key, line);
  }

  const templateKeys = new Set<string>();
  const orderedLines = template.split(/\r?\n/).map((line) => {
    const key = envKey(line);
    if (!key) return line;
    templateKeys.add(key);
    return existingLines.get(key) ?? line;
  });
  const extras = [...existingLines]
    .filter(([key]) => !templateKeys.has(key))
    .map(([, line]) => line);
  if (extras.length > 0) orderedLines.push("", "# Additional local settings", ...extras);
  return `${orderedLines.join("\n").trimEnd()}\n`;
}

function requiredValue(values: Map<string, string>, key: string): string {
  const value = values.get(key)?.trim();
  if (!value) throw new Error(`Missing required value for ${key} in .env.`);
  return value;
}

function validateDatabaseUrl(value: string, key: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${key} must be a valid PostgreSQL URL.`);
  }
  if ((url.protocol !== "postgres:" && url.protocol !== "postgresql:") || !url.pathname.slice(1)) {
    throw new Error(`${key} must be a PostgreSQL URL with a database name.`);
  }
  return url;
}

function validateHttpUrl(value: string, key: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${key} must be an absolute URL in .env.`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${key} must use http or https.`);
  }
  return url;
}

const currentRoot = realPath(projectRoot);
let commonGitDir = resolve(currentRoot, ".git");
try {
  const gitCommonDir = gitOutput(["rev-parse", "--git-common-dir"]);
  commonGitDir = resolve(currentRoot, gitCommonDir);
} catch {
  // env:setup can still configure a standalone copy that is not a Git worktree.
}
const mainRoot = basename(commonGitDir) === ".git" ? dirname(commonGitDir) : currentRoot;
const worktrees = listWorktrees();
const existingContents = await readOptional(envPath);
const initialValues = existingContents ? parseEnvFile(existingContents) : new Map<string, string>();
const identity = initialValues.get("WORKTREE_ID")?.trim() || worktreeIdentity(currentRoot);
const isMainWorktree = currentRoot === mainRoot;
const useCurrentPorts = Boolean(initialValues.get("WORKTREE_ID")) || isMainWorktree;
const { apiPort, webPort, testApiPort, testWebPort } = await choosePorts(
  currentRoot,
  mainRoot,
  identity,
  worktrees,
  initialValues,
  useCurrentPorts,
);

const composeNames = new Set<string>();
for (const worktree of worktrees) {
  const contents = await readOptional(resolve(worktree, ".env"));
  if (!contents) continue;
  const name = parseEnvFile(contents).get("COMPOSE_PROJECT_NAME")?.trim();
  if (name) composeNames.add(name);
}
if (composeNames.size > 1) {
  throw new Error(
    `Worktrees have different COMPOSE_PROJECT_NAME values: ${[...composeNames].join(", ")}.`,
  );
}
const composeProjectName =
  initialValues.get("COMPOSE_PROJECT_NAME")?.trim() ||
  [...composeNames][0] ||
  projectComposeName(mainRoot);

let contents = existingContents;
if (contents === undefined) {
  const example = await readFile(examplePath, "utf8");
  const dbPrefix = identity.replaceAll("-", "_");
  const replacements: Record<string, string> = {
    __WORKTREE_ID__: identity,
    __COMPOSE_PROJECT_NAME__: composeProjectName,
    __DEV_DATABASE__: `${dbPrefix}_dev`,
    __TEST_DATABASE__: `${dbPrefix}_test`,
    __API_PORT__: String(apiPort),
    __WEB_PORT__: String(webPort),
    __TEST_API_PORT__: String(testApiPort),
    __TEST_WEB_PORT__: String(testWebPort),
    __BETTER_AUTH_SECRET__: randomBytes(32).toString("base64url"),
  };
  contents = example.replace(/__[A-Z_]+__/g, (match) => replacements[match] ?? match);
  await writeFile(envPath, contents, { encoding: "utf8", flag: "wx", mode: 0o600 });
} else {
  const legacyLinkedWorktree = !isMainWorktree && !initialValues.get("WORKTREE_ID");
  const defaultDbPrefix = identity.replaceAll("-", "_");
  const configuredDatabaseUrl = initialValues.get("DATABASE_URL")?.trim();
  const templateDatabaseUrl = `${defaultDatabaseUrl}/${defaultDbPrefix}_dev`;
  let devDatabaseUrl = configuredDatabaseUrl || templateDatabaseUrl;

  if (legacyLinkedWorktree) {
    devDatabaseUrl = withDatabaseName(devDatabaseUrl, `${defaultDbPrefix}_dev`);
    contents = replaceValue(contents, "DATABASE_URL", devDatabaseUrl);
    contents = replaceValue(contents, "PORT", String(apiPort));
    contents = replaceValue(contents, "WEB_PORT", String(webPort));
    contents = replaceValue(contents, "TEST_PORT", String(testApiPort));
    contents = replaceValue(contents, "TEST_WEB_PORT", String(testWebPort));
    contents = replaceValue(contents, "BETTER_AUTH_URL", `http://localhost:${apiPort}`);
    contents = replaceValue(contents, "WEB_ORIGIN", `http://localhost:${webPort}`);
    contents = replaceValue(contents, "API_INTERNAL_URL", `http://localhost:${apiPort}`);
  }

  let values = parseEnvFile(contents);
  if (!values.get("BETTER_AUTH_SECRET")?.trim()) {
    contents = replaceValue(contents, "BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
  }
  contents = setIfMissing(contents, "WORKTREE_ID", identity);
  contents = setIfMissing(contents, "COMPOSE_PROJECT_NAME", composeProjectName);
  contents = setIfMissing(contents, "DATABASE_URL", devDatabaseUrl);

  values = parseEnvFile(contents);
  const currentDatabaseUrl = requiredValue(values, "DATABASE_URL");
  let testDatabaseUrl = values.get("TEST_DATABASE_URL")?.trim();
  if (!testDatabaseUrl || legacyLinkedWorktree) {
    const currentName = databaseName(currentDatabaseUrl);
    const testName = legacyLinkedWorktree ? `${defaultDbPrefix}_test` : `${currentName}_test`;
    testDatabaseUrl = withDatabaseName(currentDatabaseUrl, testName);
    contents = replaceValue(contents, "TEST_DATABASE_URL", testDatabaseUrl);
  }

  contents = setIfMissing(contents, "PORT", String(apiPort));
  contents = setIfMissing(contents, "WEB_PORT", String(webPort));
  contents = setIfMissing(contents, "TEST_PORT", String(testApiPort));
  contents = setIfMissing(contents, "TEST_WEB_PORT", String(testWebPort));
  contents = setIfMissing(contents, "BETTER_AUTH_URL", `http://localhost:${apiPort}`);
  contents = setIfMissing(contents, "WEB_ORIGIN", `http://localhost:${webPort}`);
  contents = setIfMissing(contents, "API_INTERNAL_URL", `http://localhost:${apiPort}`);
  await writeFile(envPath, contents, "utf8");
}

contents = contents
  .split(/\r?\n/)
  .filter((line) => envKey(line) !== "VITE_SERVER_URL")
  .join("\n");
contents = canonicalizeEnv(await readFile(examplePath, "utf8"), contents);
await writeFile(envPath, contents, "utf8");
await chmod(envPath, 0o600);
contents = await readFile(envPath, "utf8");
const values = parseEnvFile(contents);
const requiredKeys = [
  "WORKTREE_ID",
  "COMPOSE_PROJECT_NAME",
  "DATABASE_URL",
  "TEST_DATABASE_URL",
  "POSTGRES_DB",
  "POSTGRES_USER",
  "POSTGRES_PASSWORD",
  "BETTER_AUTH_SECRET",
  "BETTER_AUTH_URL",
  "WEB_ORIGIN",
  "PORT",
  "WEB_PORT",
  "TEST_PORT",
  "TEST_WEB_PORT",
  "API_INTERNAL_URL",
];
const missingKeys = requiredKeys.filter((key) => !values.get(key)?.trim());
if (missingKeys.length > 0) {
  throw new Error(`Missing required values in .env: ${missingKeys.join(", ")}`);
}

const devUrl = validateDatabaseUrl(requiredValue(values, "DATABASE_URL"), "DATABASE_URL");
const testUrl = validateDatabaseUrl(
  requiredValue(values, "TEST_DATABASE_URL"),
  "TEST_DATABASE_URL",
);
if (devUrl.host === testUrl.host && devUrl.pathname === testUrl.pathname) {
  throw new Error("DATABASE_URL and TEST_DATABASE_URL must point to different databases.");
}

for (const key of ["BETTER_AUTH_URL", "WEB_ORIGIN", "API_INTERNAL_URL"]) {
  validateHttpUrl(requiredValue(values, key), key);
}

const secret = requiredValue(values, "BETTER_AUTH_SECRET");
if (secret.length < 32) throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long.");

for (const key of ["PORT", "WEB_PORT", "TEST_PORT", "TEST_WEB_PORT"]) {
  const port = Number(requiredValue(values, key));
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${key} must be an integer between 1 and 65535.`);
  }
}

console.log(
  `Validated .env for ${requiredValue(values, "WORKTREE_ID")}: ` +
    `dev=${decodeURIComponent(devUrl.pathname.slice(1))}, ` +
    `test=${decodeURIComponent(testUrl.pathname.slice(1))}, ` +
    `api=${requiredValue(values, "PORT")}, web=${requiredValue(values, "WEB_PORT")}, ` +
    `test-api=${requiredValue(values, "TEST_PORT")}, test-web=${requiredValue(values, "TEST_WEB_PORT")}.`,
);
