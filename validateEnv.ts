import fs from "fs";
import path from "path";

interface IEnvValidationResult {
  requiredButMissing: string[];
  usedButNotInExample: string[];
  optionalAndMissing: string[];
}

interface IExampleEnvVariables {
  requiredVars: Record<string, string>;
  optionalVars: Record<string, string>;
}

/**
 * This function validates the environment variables in the .example.env file, the runtime environment and the code.
 *
 * It checks
 * - if all variables in the code are defined in the .example.env file (throws error if not)
 * - if all required variables in the .example.env file are defined in the runtime environment (throws error if not)
 * - if all optional variables in the .example.env file are defined in the runtime environment (logs warning if not)
 */
export function validateEnv() {
  const exampleEnvVars = getExampleEnvVariables();
  const usedEnvVars = findUsedEnvVariables();

  const validationResult = validateEnvironmentVariables(exampleEnvVars, usedEnvVars);

  if (validationResult.requiredButMissing.length > 0) {
    throwMissingVariablesError(validationResult.requiredButMissing);
  }

  if (validationResult.usedButNotInExample.length > 0) {
    throwUsedButNotInExampleError(validationResult.usedButNotInExample);
  }

  validationResult.optionalAndMissing.forEach((varName) => {
    console.warn(`❕ Optional environment variable ${varName} is not defined.`);
  });

  console.log("✅ Environment variables validated successfully");
}

function getExampleEnvVariables(): IExampleEnvVariables {
  const exampleEnvPath = path.join(process.cwd(), ".example.env");
  const exampleEnvContent = fs.readFileSync(exampleEnvPath, "utf8");

  const requiredVars: Record<string, string> = {};
  const optionalVars: Record<string, string> = {};

  const lines = exampleEnvContent.split("\n");
  for (const line of lines) {
    const [key, ...valueParts] = line.split("=");
    if (!line.startsWith("#") && line.includes("validateEnv-optional")) {
      optionalVars[key!.trim()] = valueParts.join("=").trim();
    } else if (!line.startsWith("#") && line.includes("=")) {
      requiredVars[key!.trim()] = valueParts.join("=").trim();
    }
  }

  return { requiredVars, optionalVars };
}

function findUsedEnvVariables(): Set<string> {
  const projectFiles = findTsAndJsFiles(process.cwd());
  const usedEnvVars = new Set<string>();

  projectFiles.forEach((file) => {
    const content = fs.readFileSync(file, "utf8");
    const matches = content.match(/process\.env[.[]['"]?([A-Z_][A-Z0-9_]*)['"]?]?/g) || [];
    matches.forEach((match) => {
      const varName = match.replace(/process\.env[.[]['"]?/, "").replace(/['"]?]?$/, "");
      usedEnvVars.add(varName);
    });
  });

  return usedEnvVars;
}

function validateEnvironmentVariables(
  exampleEnvVars: IExampleEnvVariables,
  usedEnvVars: Set<string>,
): IEnvValidationResult {
  const requiredButMissing = Object.keys(exampleEnvVars.requiredVars).filter((key) => !process.env[key]);
  const optionalAndMissing = Object.keys(exampleEnvVars.optionalVars).filter((key) => !process.env[key]);
  const usedButNotInExample = Array.from(usedEnvVars).filter(
    (key) =>
      !Object.keys(exampleEnvVars.requiredVars).includes(key) &&
      !Object.keys(exampleEnvVars.optionalVars).includes(key),
  );

  return { requiredButMissing, usedButNotInExample, optionalAndMissing };
}

function throwMissingVariablesError(missingVars: string[]): never {
  throw new Error(
    `Missing required environment variables:\n${missingVars.join("\n")}\n\n` +
      `Please check your .env file and ensure all required variables are defined.`,
  );
}

function throwUsedButNotInExampleError(usedButNotInExample: string[]): never {
  throw new Error(
    `Found environment variables in code that are not defined in example.env:\n${usedButNotInExample.join("\n")}\n\n` +
      `Please add these variables to your example.env file.`,
  );
}

function findTsAndJsFiles(dir: string): string[] {
  const files: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
      files.push(...findTsAndJsFiles(fullPath));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) &&
      !entry.name.endsWith(".d.ts")
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

validateEnv();
