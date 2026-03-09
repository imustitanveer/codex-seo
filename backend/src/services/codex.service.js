const env = require("../config/env");

class CodexService {
  constructor() {
    this.client = null;
    this.threadCache = new Map();
  }

  async _getClient() {
    if (this.client) {
      return this.client;
    }

    const sdk = await import("@openai/codex-sdk");
    const { Codex } = sdk;
    this.client = new Codex();
    return this.client;
  }

  async _getThread(threadId) {
    const codex = await this._getClient();

    if (threadId && this.threadCache.has(threadId)) {
      return this.threadCache.get(threadId);
    }

    const threadOptions = {
      workingDirectory: env.codexWorkingDirectory,
      sandboxMode: env.codexSandboxMode,
      networkAccessEnabled: env.codexNetworkAccessEnabled,
      approvalPolicy: env.codexApprovalPolicy,
      skipGitRepoCheck: false,
    };

    if (env.codexModel) {
      threadOptions.model = env.codexModel;
    }

    const thread = threadId
      ? codex.resumeThread(threadId, threadOptions)
      : codex.startThread(threadOptions);

    if (threadId) {
      this.threadCache.set(threadId, thread);
    }

    return thread;
  }

  async runPrompt({ endpoint, prompt, outputSchema, threadId, timeoutMs, onLog }) {
    const log =
      typeof onLog === "function"
        ? onLog
        : () => {};
    log({
      level: "info",
      message: threadId ? "Resuming Codex thread" : "Starting Codex thread",
      metadata: { threadId: threadId || null },
    });

    const thread = await this._getThread(threadId);
    const controller = new AbortController();
    const effectiveTimeoutMs =
      Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : env.codexTimeoutMs;
    const timeout = setTimeout(() => controller.abort(), effectiveTimeoutMs);

    try {
      log({ level: "info", message: "Prompt dispatch started" });
      const turn = await thread.run(prompt, {
        outputSchema,
        signal: controller.signal,
      });

      const resolvedThreadId = thread.id || threadId || null;
      if (resolvedThreadId && !this.threadCache.has(resolvedThreadId)) {
        this.threadCache.set(resolvedThreadId, thread);
      }
      log({
        level: "info",
        message: "Codex response received",
        metadata: { threadId: resolvedThreadId },
      });

      let parsed = null;
      try {
        parsed = JSON.parse(turn.finalResponse || "{}");
      } catch (_error) {
        // Keep parsed as null; caller can handle malformed output.
      }

      return {
        endpoint,
        threadId: resolvedThreadId,
        parsed,
        raw: {
          finalResponse: turn.finalResponse,
          items: turn.items,
          usage: turn.usage,
        },
      };
    } catch (error) {
      log({
        level: "error",
        message: "Codex execution failed",
        metadata: { endpoint, message: error.message },
      });
      const wrapped = new Error("Codex execution failed");
      wrapped.statusCode = error.name === "AbortError" ? 504 : 502;
      wrapped.code = error.name === "AbortError" ? "CODEX_TIMEOUT" : "CODEX_EXECUTION_FAILED";
      wrapped.details = {
        endpoint,
        threadId: thread.id || threadId || null,
        message: error.message,
        timeoutMs: effectiveTimeoutMs,
        hint:
          error.name === "AbortError"
            ? "Increase options.timeoutMs or simplify prompt scope."
            : undefined,
      };
      throw wrapped;
    } finally {
      clearTimeout(timeout);
    }
  }
}

module.exports = new CodexService();
