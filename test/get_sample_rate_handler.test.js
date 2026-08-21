const { test } = require("node:test");
const assert = require("node:assert/strict");
const { handleGetSampleRate } = require("./get_sample_rate_handler.js");

class MethodResult {
  constructor() {
    this.completed = false;
    this.kind = null;
    this.payload = null;
  }

  success(value) {
    this._complete("success", value);
  }

  error(code, message, details) {
    this._complete("error", { code, message, details });
  }

  notImplemented() {
    this._complete("notImplemented", null);
  }

  _complete(kind, payload) {
    if (this.completed) {
      throw new Error("MethodResult completed more than once");
    }
    this.completed = true;
    this.kind = kind;
    this.payload = payload;
  }
}

function settleOrHang(promise, ms = 200) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error("handler hung: MethodResult never completed")), ms);
    }),
  ]);
}

test("capturer=null completes MethodResult with UNAVAILABLE and never hangs", async () => {
  const result = new MethodResult();
  await settleOrHang(handleGetSampleRate(null, result));
  assert.equal(result.completed, true);
  assert.equal(result.kind, "error");
  assert.equal(result.payload.code, "UNAVAILABLE");
  assert.match(result.payload.message, /not initialized/i);
});

test("getStreamInfo reject completes MethodResult with error and never hangs", async () => {
  const result = new MethodResult();
  const capturer = {
    getStreamInfo() {
      return Promise.reject(new Error("stream info failed"));
    },
  };
  await settleOrHang(handleGetSampleRate(capturer, result));
  assert.equal(result.completed, true);
  assert.equal(result.kind, "error");
  assert.equal(result.payload.code, "UNAVAILABLE");
  assert.match(result.payload.message, /stream info/i);
});

test("running capturer returns samplingRate on the happy path", async () => {
  const result = new MethodResult();
  const capturer = {
    getStreamInfo() {
      return Promise.resolve({ samplingRate: 44100 });
    },
  };
  await settleOrHang(handleGetSampleRate(capturer, result));
  assert.equal(result.completed, true);
  assert.equal(result.kind, "success");
  assert.equal(result.payload, 44100);
});
