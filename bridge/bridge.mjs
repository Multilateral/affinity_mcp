import http from "node:http";
import readline from "node:readline";

const HOST = process.env.AFFINITY_MCP_HOST || "::1";
const PORT = Number.parseInt(process.env.AFFINITY_MCP_PORT || "6767", 10);
const FAMILY = HOST.includes(":") ? 6 : 4;
let targetProtocolVersion = process.env.AFFINITY_PROTOCOL_VERSION || "2025-11-25";

let messagePath = null;
let closing = false;
const outboundQueue = [];
const initRequests = new Map();

function logError(message, err) {
  const detail = err instanceof Error ? err.stack || err.message : err ? String(err) : "";
  process.stderr.write(`[affinity-mcp-bridge] ${message}${detail ? `: ${detail}` : ""}\n`);
}

function writeStdout(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function emitJsonRpcError(id, code, message, data) {
  if (id === undefined || id === null) return;
  const errObj = { code, message };
  if (data !== undefined) errObj.data = data;
  writeStdout({ jsonrpc: "2.0", id, error: errObj });
}

function resolveMessagePath(rawEndpoint) {
  const trimmed = rawEndpoint.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    const parsed = new URL(trimmed);
    return `${parsed.pathname}${parsed.search}`;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function postMessage(payload) {
  if (!messagePath) {
    outboundQueue.push(payload);
    return;
  }

  const body = JSON.stringify(payload);
  const req = http.request(
    {
      hostname: HOST,
      port: PORT,
      family: FAMILY,
      path: messagePath,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
    },
    (res) => {
      let responseBody = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        responseBody += chunk;
      });
      res.on("end", () => {
        if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
          logError(`POST ${messagePath} returned HTTP ${res.statusCode}`, responseBody);
          if (payload.id !== undefined) {
            initRequests.delete(payload.id);
            emitJsonRpcError(
              payload.id,
              -32000,
              `Affinity MCP HTTP error ${res.statusCode}`,
              responseBody || undefined
            );
          }
        }
      });
    }
  );

  req.on("error", (err) => {
    logError(`POST ${messagePath} failed`, err);
    if (payload.id !== undefined) {
      initRequests.delete(payload.id);
      emitJsonRpcError(payload.id, -32000, `Affinity MCP request failed: ${err.message}`);
    }
  });

  req.end(body);
}

function flushOutboundQueue() {
  while (outboundQueue.length > 0 && messagePath) {
    const next = outboundQueue.shift();
    postMessage(next);
  }
}

function handleSseEvent(eventName, rawData) {
  if (!rawData) return;

  if (eventName === "endpoint") {
    try {
      messagePath = resolveMessagePath(rawData);
      flushOutboundQueue();
    } catch (err) {
      logError(`Invalid endpoint event payload "${rawData}"`, err);
    }
    return;
  }

  if (eventName !== "message") return;

  let msg;
  try {
    msg = JSON.parse(rawData);
  } catch (err) {
    logError(`Ignoring non-JSON SSE event (${eventName})`, err);
    return;
  }

  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0") {
    return;
  }

  if (msg && msg.id !== undefined && initRequests.has(msg.id)) {
    const entry = initRequests.get(msg.id);
    const supported = msg.error?.data?.supported;
    if (
      msg.error?.code === -32602 &&
      Array.isArray(supported) &&
      supported.length > 0 &&
      !entry.retried
    ) {
      entry.retried = true;
      targetProtocolVersion = String(supported[0]);
      const retryMsg = structuredClone(entry.originalMsg);
      retryMsg.params = {
        ...(retryMsg.params || {}),
        protocolVersion: targetProtocolVersion,
      };
      postMessage(retryMsg);
      return;
    }

    initRequests.delete(msg.id);
    if (msg.result && typeof msg.result === "object" && entry.requestedVersion) {
      msg.result.protocolVersion = entry.requestedVersion;
    }
  }

  writeStdout(msg);
}

const sseReq = http.request(
  {
    hostname: HOST,
    port: PORT,
    family: FAMILY,
    path: "/sse",
    method: "GET",
    headers: {
      Accept: "text/event-stream",
      "Cache-Control": "no-cache",
    },
  },
  (res) => {
    if (res.statusCode !== 200) {
      logError(`SSE connection to [${HOST}]:${PORT}/sse failed with status ${res.statusCode}`);
      process.exit(1);
    }

    res.setEncoding("utf8");
    let buffer = "";
    let currentEvent = "message";
    let dataLines = [];

    const dispatch = () => {
      if (dataLines.length > 0) {
        handleSseEvent(currentEvent, dataLines.join("\n"));
      }
      currentEvent = "message";
      dataLines = [];
    };

    res.on("data", (chunk) => {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (line === "") {
          dispatch();
        } else if (line.startsWith(":")) {
          // SSE comment / keepalive
        } else if (line.startsWith("event:")) {
          currentEvent = line.slice(6).trim() || "message";
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).replace(/^ /, ""));
        }
      }
    });

    res.on("end", () => {
      if (!closing) {
        logError("Affinity SSE stream closed unexpectedly");
        process.exit(1);
      }
    });

    res.on("error", (err) => {
      if (!closing) {
        logError("Affinity SSE stream error", err);
        process.exit(1);
      }
    });
  }
);

sseReq.setTimeout(0);

sseReq.on("error", (err) => {
  if (!closing) {
    logError(`Unable to connect to Affinity MCP at http://[${HOST}]:${PORT}/sse (is Affinity open with MCP enabled?)`, err);
    process.exit(1);
  }
});

sseReq.end();

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch (err) {
    logError("Received invalid JSON on stdin", err);
    return;
  }

  if (msg && msg.method === "initialize" && msg.id !== undefined) {
    initRequests.set(msg.id, {
      requestedVersion: msg.params?.protocolVersion,
      originalMsg: structuredClone(msg),
      retried: false,
    });
    msg.params = {
      ...(msg.params || {}),
      protocolVersion: targetProtocolVersion,
    };
  }

  postMessage(msg);
});

rl.on("close", () => {
  closing = true;
  sseReq.destroy();
  process.exit(0);
});
