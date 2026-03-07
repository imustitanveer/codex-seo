const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const env = require("../config/env");

class PythonRunnerService {
  constructor() {
    this.pythonBin = env.pythonBin;
    this.timeoutMs = env.pythonScriptTimeoutMs;
    this.scriptsDir = env.skillScriptsDir;
    this.allowedScripts = new Set([
      "fetch_page.py",
      "parse_html.py",
      "analyze_visual.py",
      "capture_screenshot.py",
    ]);
  }

  listScripts() {
    return Array.from(this.allowedScripts);
  }

  async run(scriptName, args = []) {
    if (!this.allowedScripts.has(scriptName)) {
      const error = new Error("Script is not allowed");
      error.statusCode = 400;
      error.code = "SCRIPT_NOT_ALLOWED";
      error.details = { scriptName };
      throw error;
    }

    const scriptPath = path.join(this.scriptsDir, scriptName);
    if (!fs.existsSync(scriptPath)) {
      const error = new Error("Script not found");
      error.statusCode = 404;
      error.code = "SCRIPT_NOT_FOUND";
      error.details = { scriptPath };
      throw error;
    }

    return new Promise((resolve, reject) => {
      const child = spawn(this.pythonBin, [scriptPath, ...args], {
        cwd: path.resolve(__dirname, "../../"),
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";
      let timedOut = false;

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill("SIGTERM");
      }, this.timeoutMs);

      child.stdout.on("data", (chunk) => {
        stdout += chunk.toString("utf8");
      });

      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString("utf8");
      });

      child.on("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });

      child.on("close", (code) => {
        clearTimeout(timer);

        if (timedOut) {
          const error = new Error("Script execution timed out");
          error.statusCode = 504;
          error.code = "SCRIPT_TIMEOUT";
          error.details = { timeoutMs: this.timeoutMs, scriptName };
          return reject(error);
        }

        const result = {
          script: scriptName,
          args,
          code,
          stdout: stdout.trim(),
          stderr: stderr.trim(),
        };

        if (code !== 0) {
          const error = new Error("Script execution failed");
          error.statusCode = 502;
          error.code = "SCRIPT_EXECUTION_FAILED";
          error.details = result;
          return reject(error);
        }

        resolve(result);
      });
    });
  }
}

module.exports = new PythonRunnerService();
