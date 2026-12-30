var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/shared/planConfig.ts
var PRO_PLAN_AI_CREDITS_LIMIT;
var init_planConfig = __esm({
  "src/shared/planConfig.ts"() {
    PRO_PLAN_AI_CREDITS_LIMIT = 80;
  }
});

// src/shared/templateRenderer.ts
var init_templateRenderer = __esm({
  "src/shared/templateRenderer.ts"() {
  }
});

// src/shared/types.ts
var DEFAULT_AVATAR;
var init_types = __esm({
  "src/shared/types.ts"() {
    init_templateRenderer();
    DEFAULT_AVATAR = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none'><circle cx='32' cy='32' r='32' fill='%236D28D9'/><circle cx='32' cy='24' r='11' fill='%23FFFFFF'/><path d='M14 52C14 42 22 37 32 37C42 37 50 42 50 52' fill='%23FFFFFF'/></svg>";
  }
});

// src/server/models/User.ts
var User_exports = {};
__export(User_exports, {
  User: () => User
});
var import_mongoose, UserSchema, User;
var init_User = __esm({
  "src/server/models/User.ts"() {
    import_mongoose = __toESM(require("mongoose"), 1);
    init_planConfig();
    init_types();
    UserSchema = new import_mongoose.Schema(
      {
        email: {
          type: String,
          required: true,
          unique: true,
          lowercase: true,
          trim: true,
          index: true
        },
        passwordHash: {
          type: String,
          required: true
        },
        name: {
          type: String,
          required: true,
          trim: true
        },
        role: {
          type: String,
          enum: ["freelancer", "admin"],
          default: "freelancer"
        },
        avatar: {
          type: String,
          default: DEFAULT_AVATAR
        },
        aiCreditsRemaining: {
          type: Number,
          default: PRO_PLAN_AI_CREDITS_LIMIT
        },
        isEmailVerified: {
          type: Boolean,
          default: false
        },
        emailVerificationCodeHash: {
          type: String,
          required: false
        },
        emailVerificationExpiresAt: {
          type: Date,
          required: false
        },
        emailVerificationAttempts: {
          type: Number,
          default: 0
        },
        emailVerificationLastSentAt: {
          type: Date,
          required: false
        },
        passwordResetTokenHash: {
          type: String,
          required: false
        },
        passwordResetExpiresAt: {
          type: Date,
          required: false
        },
        passwordResetUsed: {
          type: Boolean,
          default: false
        },
        passwordResetLastRequestedAt: {
          type: Date,
          required: false
        }
      },
      {
        timestamps: true
      }
    );
    User = import_mongoose.default.model("User", UserSchema);
  }
});

// server.ts
var import_express9 = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");

// src/server/app.ts
var import_cors = __toESM(require("cors"), 1);
var import_express8 = __toESM(require("express"), 1);

// src/server/config/env.ts
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var DEPRECATED_OR_UNAVAILABLE_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.0-flash-exp",
  "gemini-1.5-flash",
  "gemini-1.5-pro"
];
var rawModel = (process.env.GEMINI_MODEL || "").trim();
var isDeprecatedPrimary = !rawModel || DEPRECATED_OR_UNAVAILABLE_MODELS.includes(rawModel);
var resolvedModel = isDeprecatedPrimary ? "gemini-2.5-flash" : rawModel;
var rawFallback = (process.env.GEMINI_FALLBACK_MODEL || "").trim();
var isDeprecatedFallback = !rawFallback || DEPRECATED_OR_UNAVAILABLE_MODELS.includes(rawFallback);
var resolvedFallback = isDeprecatedFallback ? "gemini-2.5-flash-lite" : rawFallback;
var nodeEnv = process.env.NODE_ENV || "development";
var DEV_INSECURE_JWT_SECRET = "super-secret-jwt-key-change-in-production-12345";
var mongodbUri = (process.env.MONGODB_URI || "").trim();
if (nodeEnv === "production" && (!mongodbUri || /mongodb(?:\+srv)?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\b/i.test(
  mongodbUri
))) {
  throw new Error(
    "FATAL CONFIGURATION ERROR: MONGODB_URI must be set to a reachable MongoDB Atlas URI in production."
  );
}
var jwtSecret = process.env.JWT_SECRET;
if (nodeEnv === "production") {
  if (!jwtSecret || jwtSecret.trim() === "" || jwtSecret === DEV_INSECURE_JWT_SECRET) {
    throw new Error(
      "FATAL CONFIGURATION ERROR: JWT_SECRET must be explicitly defined in production and cannot use insecure default placeholders."
    );
  }
} else {
  jwtSecret = jwtSecret || DEV_INSECURE_JWT_SECRET;
}
var ENV = {
  PORT: parseInt(process.env.PORT || "3002", 10),
  NODE_ENV: nodeEnv,
  MONGODB_URI: mongodbUri || "mongodb://127.0.0.1:27017/freelancer_copilot",
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  GEMINI_MODEL: resolvedModel,
  GEMINI_FALLBACK_MODEL: resolvedFallback
};

// src/server/middleware/security.ts
function securityHeadersMiddleware(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  if (ENV.NODE_ENV === "production") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  res.removeHeader("X-Powered-By");
  next();
}
function sanitizeNoSql(input) {
  if (input === null || typeof input !== "object") {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map(sanitizeNoSql);
  }
  const cleanObj = {};
  for (const [key, value] of Object.entries(input)) {
    if (key.startsWith("$") || key.includes(".")) {
      continue;
    }
    cleanObj[key] = sanitizeNoSql(value);
  }
  return cleanObj;
}
function noSqlSanitizerMiddleware(req, res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeNoSql(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = sanitizeNoSql(req.query);
  }
  if (req.params && typeof req.params === "object") {
    req.params = sanitizeNoSql(req.params);
  }
  next();
}

// src/server/utils/logger.ts
var SENSITIVE_KEYS = /* @__PURE__ */ new Set([
  "password",
  "passwordhash",
  "token",
  "accesstoken",
  "refreshtoken",
  "authorization",
  "cookie",
  "gemini_api_key",
  "jwt_secret",
  "secret",
  "apikey"
]);
function redactSensitiveData(data) {
  if (data === null || typeof data !== "object") {
    return data;
  }
  if (Array.isArray(data)) {
    return data.map(redactSensitiveData);
  }
  const clean = {};
  for (const [key, value] of Object.entries(data)) {
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_KEYS.has(lowerKey)) {
      clean[key] = "[REDACTED]";
    } else if (typeof value === "object" && value !== null) {
      clean[key] = redactSensitiveData(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}
var logger = {
  info: (message, meta) => {
    if (ENV.NODE_ENV === "test") return;
    const cleanMeta = meta ? redactSensitiveData(meta) : "";
    console.log(`[INFO] [${(/* @__PURE__ */ new Date()).toISOString()}] ${message}`, cleanMeta ? JSON.stringify(cleanMeta) : "");
  },
  warn: (message, meta) => {
    const cleanMeta = meta ? redactSensitiveData(meta) : "";
    console.warn(`[WARN] [${(/* @__PURE__ */ new Date()).toISOString()}] ${message}`, cleanMeta ? JSON.stringify(cleanMeta) : "");
  },
  error: (message, error) => {
    let errDetail = "";
    if (error instanceof Error) {
      errDetail = {
        name: error.name,
        message: error.message,
        ...ENV.NODE_ENV !== "production" ? { stack: error.stack } : {}
      };
    } else if (error) {
      errDetail = redactSensitiveData(error);
    }
    console.error(`[ERROR] [${(/* @__PURE__ */ new Date()).toISOString()}] ${message}`, errDetail ? JSON.stringify(errDetail) : "");
  }
};
function requestLoggerMiddleware(req, res, next) {
  const start = Date.now();
  const { method, originalUrl } = req;
  res.on("finish", () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    if (originalUrl === "/api/health" || originalUrl === "/api/ready") {
      return;
    }
    if (statusCode >= 500) {
      logger.error(`${method} ${originalUrl} ${statusCode} - ${duration}ms`);
    } else if (statusCode >= 400) {
      logger.warn(`${method} ${originalUrl} ${statusCode} - ${duration}ms`);
    } else {
      logger.info(`${method} ${originalUrl} ${statusCode} - ${duration}ms`);
    }
  });
  next();
}

// src/server/middleware/rateLimiter.ts
var rateLimitStores = /* @__PURE__ */ new Map();
function getClientIdentifier(req) {
  const authReq = req;
  if (authReq.userId) {
    return `user:${authReq.userId}`;
  }
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}
function createRateLimiter(options) {
  const { windowMs, max, message = "Too many requests. Please try again later.", keyPrefix = "general" } = options;
  if (!rateLimitStores.has(keyPrefix)) {
    rateLimitStores.set(keyPrefix, /* @__PURE__ */ new Map());
  }
  const store = rateLimitStores.get(keyPrefix);
  return (req, res, next) => {
    if (process.env.NODE_ENV === "test" && !req.headers["x-test-rate-limit"]) {
      next();
      return;
    }
    const key = getClientIdentifier(req);
    const now = Date.now();
    const existing = store.get(key);
    if (!existing || now > existing.resetTime) {
      const resetTime = now + windowMs;
      store.set(key, { count: 1, resetTime });
      res.setHeader("RateLimit-Limit", max);
      res.setHeader("RateLimit-Remaining", max - 1);
      res.setHeader("RateLimit-Reset", Math.ceil(resetTime / 1e3));
      next();
      return;
    }
    existing.count += 1;
    const remaining = Math.max(0, max - existing.count);
    res.setHeader("RateLimit-Limit", max);
    res.setHeader("RateLimit-Remaining", remaining);
    res.setHeader("RateLimit-Reset", Math.ceil(existing.resetTime / 1e3));
    if (existing.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetTime - now) / 1e3));
      res.setHeader("Retry-After", retryAfterSec);
      res.status(429).json({
        success: false,
        error: "RATE_LIMIT_EXCEEDED",
        message,
        retryAfter: retryAfterSec
      });
      return;
    }
    next();
  };
}
var authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 20,
  // 20 attempts
  keyPrefix: "auth",
  message: "Too many authentication attempts. Please wait 15 minutes before trying again."
});
var verificationRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 15,
  // 15 attempts
  keyPrefix: "verify",
  message: "Too many verification attempts. Please wait 15 minutes before trying again."
});
var passwordResetRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 10,
  // 10 attempts
  keyPrefix: "pwd-reset",
  message: "Too many password reset requests. Please wait 15 minutes before trying again."
});
var analysisRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 30,
  // 30 website analyses
  keyPrefix: "analysis",
  message: "Website analysis rate limit reached. Please wait before analyzing additional websites."
});
var aiRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1e3,
  // 10 minutes
  max: 40,
  // 40 AI evaluations / intelligence prompts
  keyPrefix: "ai",
  message: "AI generation rate limit reached. Please wait a few minutes before submitting new requests."
});
var apiGeneralRateLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1e3,
  // 5 minutes
  max: 300,
  // 300 general requests
  keyPrefix: "api",
  message: "API request limit exceeded. Please slow down your requests."
});

// src/server/config/db.ts
var import_mongoose2 = __toESM(require("mongoose"), 1);
init_planConfig();
var isConnected = false;
var isInMemoryMode = false;
var connectionPromise = null;
var memoryStore = {
  users: [],
  profiles: [],
  clients: [],
  inquiries: [],
  templates: [],
  notifications: [],
  followUps: []
};
async function connectDB() {
  if (import_mongoose2.default.connection.readyState === 1 && isConnected) return;
  if (connectionPromise) return connectionPromise;
  connectionPromise = (async () => {
    try {
      import_mongoose2.default.set("strictQuery", true);
      import_mongoose2.default.set("bufferCommands", false);
      await import_mongoose2.default.connect(ENV.MONGODB_URI, {
        serverSelectionTimeoutMS: 5e3
      });
      if (import_mongoose2.default.connection.readyState !== 1) {
        throw new Error(
          "MongoDB connection did not reach the connected state."
        );
      }
      isConnected = true;
      isInMemoryMode = false;
      console.log("MongoDB connected successfully via Mongoose.");
      try {
        const { User: User2 } = await Promise.resolve().then(() => (init_User(), User_exports));
        await User2.updateMany(
          {
            $or: [
              { aiCreditsRemaining: { $exists: false } },
              { aiCreditsRemaining: { $lt: PRO_PLAN_AI_CREDITS_LIMIT } }
            ]
          },
          {
            $set: {
              aiCreditsRemaining: PRO_PLAN_AI_CREDITS_LIMIT
            }
          }
        );
        await User2.updateMany(
          { isEmailVerified: { $exists: false } },
          { $set: { isEmailVerified: true } }
        );
      } catch (migErr) {
        console.warn("User migration notice:", migErr);
      }
    } catch (error) {
      isConnected = false;
      isInMemoryMode = false;
      console.error("MongoDB connection failed:", error);
      throw error;
    } finally {
      connectionPromise = null;
    }
  })();
  return connectionPromise;
}
function isUsingMemoryDB() {
  return isInMemoryMode;
}
function getDbStatus() {
  return {
    connected: isConnected,
    mode: isInMemoryMode ? "memory" : "mongodb"
  };
}
async function disconnectDB() {
  if (import_mongoose2.default.connection.readyState !== 0) {
    try {
      await import_mongoose2.default.disconnect();
    } catch {
    }
  }
  isConnected = false;
  isInMemoryMode = false;
  connectionPromise = null;
}

// src/server/routes/authRoutes.ts
var import_express = require("express");

// src/server/controllers/authController.ts
var import_crypto = __toESM(require("crypto"), 1);
init_User();

// src/server/models/UserProfile.ts
var import_mongoose3 = __toESM(require("mongoose"), 1);
init_types();
var ServiceItemSchema = new import_mongoose3.Schema(
  {
    id: { type: String },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    basePrice: { type: Number, required: true, default: 0 },
    currency: { type: String, default: "USD" },
    pricingModel: {
      type: String,
      enum: ["fixed", "hourly", "starting_at", "custom"],
      default: "fixed"
    },
    deliveryDays: { type: Number, default: 3 },
    deliverables: [{ type: String }]
  },
  { _id: false }
);
var UserProfileSchema = new import_mongoose3.Schema(
  {
    userId: {
      type: import_mongoose3.Schema.Types.Mixed,
      required: true,
      unique: true,
      index: true
    },
    profession: {
      type: String,
      default: ""
    },
    professions: [{ type: String }],
    categories: [{ type: String }],
    specializations: [{ type: String }],
    experienceLevel: {
      type: String,
      enum: ["junior", "mid", "senior", "expert"],
      default: "mid"
    },
    bio: {
      type: String,
      default: ""
    },
    avatar: {
      type: String,
      default: DEFAULT_AVATAR
    },
    skills: [{ type: String }],
    toolsAndFrameworks: [{ type: String }],
    supportedWork: [{ type: String }],
    unsupportedWork: [{ type: String }],
    services: [ServiceItemSchema],
    pricingRules: {
      type: Object,
      default: () => ({
        minProjectPrice: 0,
        hourlyRate: 0,
        rushOrderMultiplier: 1,
        currency: "USD"
      })
    },
    businessRules: [{ type: String }],
    maxRevisions: {
      type: Number,
      default: 0
    },
    depositPercentage: {
      type: Number,
      default: 0
    },
    communicationTone: {
      type: String,
      enum: ["formal", "friendly", "concise", "detailed"],
      default: "friendly"
    },
    followUpThresholdDays: {
      type: Number,
      default: 3,
      min: 1,
      max: 30
    }
  },
  {
    timestamps: true,
    bufferCommands: false
  }
);
var UserProfile = import_mongoose3.default.model(
  "UserProfile",
  UserProfileSchema
);

// src/server/utils/passwords.ts
var import_bcryptjs = __toESM(require("bcryptjs"), 1);
var SALT_ROUNDS = 10;
async function hashPassword(password) {
  return await import_bcryptjs.default.hash(password, SALT_ROUNDS);
}
async function comparePassword(password, hash) {
  return await import_bcryptjs.default.compare(password, hash);
}

// src/server/utils/jwt.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var revokedTokens = /* @__PURE__ */ new Map();
function revokeToken(token, expiresAtEpochSeconds) {
  if (!token) return;
  const expiry = expiresAtEpochSeconds || Math.floor(Date.now() / 1e3) + 7 * 24 * 3600;
  revokedTokens.set(token, expiry);
  const now = Math.floor(Date.now() / 1e3);
  for (const [t, exp] of revokedTokens.entries()) {
    if (exp < now) {
      revokedTokens.delete(t);
    }
  }
}
function isTokenRevoked(token) {
  if (!token) return true;
  const exp = revokedTokens.get(token);
  if (!exp) return false;
  if (exp < Math.floor(Date.now() / 1e3)) {
    revokedTokens.delete(token);
    return false;
  }
  return true;
}
function signAccessToken(payload) {
  const jti = `acc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const signPayload = {
    ...payload,
    tokenType: "access",
    jti
  };
  const options = {
    expiresIn: "1h"
  };
  return import_jsonwebtoken.default.sign(signPayload, ENV.JWT_SECRET, options);
}
function signRefreshToken(payload) {
  const jti = `ref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const signPayload = {
    ...payload,
    tokenType: "refresh",
    jti
  };
  const options = {
    expiresIn: "7d"
  };
  return import_jsonwebtoken.default.sign(signPayload, ENV.JWT_SECRET, options);
}
function verifyToken(token) {
  if (isTokenRevoked(token)) {
    throw new Error("Token has been revoked");
  }
  return import_jsonwebtoken.default.verify(token, ENV.JWT_SECRET);
}
function verifyRefreshToken(token) {
  if (isTokenRevoked(token)) {
    throw new Error("Refresh token has been revoked");
  }
  const decoded = import_jsonwebtoken.default.verify(token, ENV.JWT_SECRET);
  if (decoded.tokenType && decoded.tokenType !== "refresh") {
    throw new Error("Invalid token type for refresh operation");
  }
  return decoded;
}

// src/server/controllers/authController.ts
init_planConfig();
init_types();

// src/server/services/emailService.ts
var import_nodemailer = __toESM(require("nodemailer"), 1);
var sentEmailsLog = [];
var smtpUser = process.env.SMTP_USER;
var smtpPass = process.env.SMTP_PASS;
var smtpFrom = process.env.SMTP_FROM || smtpUser;
if (!smtpUser || !smtpPass) {
  throw new Error("Missing SMTP_USER or SMTP_PASS environment variables");
}
var transporter = import_nodemailer.default.createTransport({
  service: "gmail",
  auth: {
    user: smtpUser,
    pass: smtpPass
  }
});
var emailService = {
  /**
   * Send 6-digit verification code email for account activation
   */
  async sendVerificationEmail(toEmail, code, recipientName) {
    const greeting = recipientName ? `Hello ${recipientName},` : "Hello,";
    const subject = "Your Verification Code - Freelancer AI Copilot";
    const text = `${greeting}

Thank you for signing up for Freelancer AI Copilot.

Your 6-digit verification code is:

${code}

This code will expire in 15 minutes. For security reasons, please do not share this code with anyone.

If you did not create an account, please disregard this email.

Best regards,
The Freelancer AI Copilot Team`;
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 32px; color: #1E293B;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <tr>
      <td style="padding: 32px 32px 24px 32px; background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%); text-align: center;">
        <h1 style="color: #FFFFFF; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em;">Freelancer AI Copilot</h1>
        <p style="color: #E9D5FF; margin: 6px 0 0 0; font-size: 13px;">Account Email Verification</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0; color: #334155;">${greeting}</p>
        <p style="font-size: 14px; line-height: 1.6; margin: 0 0 24px 0; color: #475569;">
          Thank you for signing up! Enter the following 6-digit verification code on the activation screen to complete your registration:
        </p>
        <div style="background-color: #F1F5F9; border: 1px dashed #CBD5E1; border-radius: 12px; padding: 20px; text-align: center; margin: 0 0 24px 0;">
          <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #6D28D9; display: inline-block;">${code}</span>
        </div>
        <p style="font-size: 12px; line-height: 1.5; color: #64748B; margin: 0 0 8px 0;">
          &bull; This code will expire in <strong>15 minutes</strong>.<br>
          &bull; For your protection, never share this code with anyone.
        </p>
        <div style="border-top: 1px solid #E2E8F0; margin-top: 24px; padding-top: 20px;">
          <p style="font-size: 12px; color: #94A3B8; margin: 0; line-height: 1.5;">
            If you did not request this verification, you can safely ignore this email.
          </p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
    const record = {
      to: toEmail.toLowerCase(),
      subject,
      text,
      html,
      code,
      sentAt: /* @__PURE__ */ new Date()
    };
    sentEmailsLog.push(record);
    try {
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: toEmail,
        subject,
        text,
        html
      });
      logger.info(
        `[EmailService] Verification email delivered to ${toEmail}, messageId=${info.messageId}`
      );
      return {
        success: true,
        messageId: info.messageId,
        previewCode: process.env.NODE_ENV !== "production" ? code : void 0
      };
    } catch (error) {
      logger.error(
        `[EmailService] Failed to send verification email to ${toEmail}`,
        error
      );
      return {
        success: false
      };
    }
  },
  /**
   * Send secure password reset link email
   */
  async sendPasswordResetEmail(toEmail, resetUrl, recipientName) {
    const greeting = recipientName ? `Hello ${recipientName},` : "Hello,";
    const subject = "Reset Your Password - Freelancer AI Copilot";
    const text = `${greeting}

We received a request to reset the password for your Freelancer AI Copilot account.

Please visit the link below to set a new password:

${resetUrl}

This single-use link will expire in 1 hour. If you did not request a password reset, you can safely ignore this email and your password will remain unchanged.

Best regards,
The Freelancer AI Copilot Team`;
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8FAFC; margin: 0; padding: 32px; color: #1E293B;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; border: 1px solid #E2E8F0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
    <tr>
      <td style="padding: 32px 32px 24px 32px; background: linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%); text-align: center;">
        <h1 style="color: #FFFFFF; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em;">Freelancer AI Copilot</h1>
        <p style="color: #E9D5FF; margin: 6px 0 0 0; font-size: 13px;">Secure Password Reset</p>
      </td>
    </tr>
    <tr>
      <td style="padding: 32px;">
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0; color: #334155;">${greeting}</p>
        <p style="font-size: 14px; line-height: 1.6; margin: 0 0 24px 0; color: #475569;">
          We received a request to reset your password. Click the button below to choose a new, secure password:
        </p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="${resetUrl}" style="background-color: #7C3AED; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-size: 14px; font-weight: 600; display: inline-block; box-shadow: 0 2px 4px rgba(124, 58, 237, 0.3);">Reset Password</a>
        </div>
        <p style="font-size: 12px; line-height: 1.5; color: #64748B; margin: 0 0 8px 0;">
          &bull; This link is single-use and will expire in <strong>1 hour</strong>.<br>
          &bull; If the button above doesn't work, copy and paste this URL into your browser:<br>
          <span style="color: #6D28D9; word-break: break-all;">${resetUrl}</span>
        </p>
        <div style="border-top: 1px solid #E2E8F0; margin-top: 24px; padding-top: 20px;">
          <p style="font-size: 12px; color: #94A3B8; margin: 0; line-height: 1.5;">
            If you did not request a password reset, please ignore this email. Your current password remains secure.
          </p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
    const record = {
      to: toEmail.toLowerCase(),
      subject,
      text,
      html,
      resetUrl,
      sentAt: /* @__PURE__ */ new Date()
    };
    sentEmailsLog.push(record);
    try {
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: toEmail,
        subject,
        text,
        html
      });
      logger.info(
        `[EmailService] Password reset email delivered to ${toEmail}, messageId=${info.messageId}`
      );
      return {
        success: true,
        messageId: info.messageId,
        resetUrl: process.env.NODE_ENV !== "production" ? resetUrl : void 0
      };
    } catch (error) {
      logger.error(
        `[EmailService] Failed to send password reset email to ${toEmail}`,
        error
      );
      return {
        success: false
      };
    }
  },
  /**
   * Retrieves the latest sent email (optionally filtered by recipient email)
   */
  getLatestEmail(toEmail) {
    if (!toEmail) {
      return sentEmailsLog[sentEmailsLog.length - 1];
    }
    const lower = toEmail.toLowerCase();
    for (let i = sentEmailsLog.length - 1; i >= 0; i--) {
      if (sentEmailsLog[i].to === lower) {
        return sentEmailsLog[i];
      }
    }
    return void 0;
  },
  /**
   * Get all sent emails (for testing / auditing)
   */
  getAllSentEmails() {
    return [...sentEmailsLog];
  },
  /**
   * Clear email logs (for test teardowns)
   */
  clearSentEmails() {
    sentEmailsLog.length = 0;
  }
};

// src/server/controllers/authController.ts
function generate6DigitCode() {
  return import_crypto.default.randomInt(1e5, 1e6).toString();
}
function hashCode(value) {
  return import_crypto.default.createHash("sha256").update(value).digest("hex");
}
function setRefreshTokenCookie(res, refreshToken2) {
  const isProd = ENV.NODE_ENV === "production";
  const cookieParts = [
    `refreshToken=${encodeURIComponent(refreshToken2)}`,
    "HttpOnly",
    "Path=/api/auth",
    "SameSite=Lax",
    "Max-Age=604800"
    // 7 days in seconds
  ];
  if (isProd) {
    cookieParts.push("Secure");
  }
  res.setHeader("Set-Cookie", cookieParts.join("; "));
}
function clearRefreshTokenCookie(res) {
  const isProd = ENV.NODE_ENV === "production";
  const cookieParts = [
    "refreshToken=",
    "HttpOnly",
    "Path=/api/auth",
    "SameSite=Lax",
    "Max-Age=0"
  ];
  if (isProd) {
    cookieParts.push("Secure");
  }
  res.setHeader("Set-Cookie", cookieParts.join("; "));
}
function extractRefreshToken(req) {
  if (req.body && typeof req.body.refreshToken === "string" && req.body.refreshToken.trim()) {
    return req.body.refreshToken.trim();
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;\s*)refreshToken=([^;]+)/);
    if (match && match[1]) {
      return decodeURIComponent(match[1]);
    }
  }
  return null;
}
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const cleanEmail = (email || "").toLowerCase().trim();
    const cleanName = (name || "").trim();
    if (isUsingMemoryDB()) {
      const existingUser2 = memoryStore.users.find(
        (u) => u.email === cleanEmail
      );
      if (existingUser2) {
        res.status(400).json({
          success: false,
          error: "User with this email already exists"
        });
        return;
      }
      const passwordHash2 = await hashPassword(password);
      const userId = "mem_" + Date.now() + Math.random().toString(36).substr(2, 4);
      const verificationCode2 = generate6DigitCode();
      const codeHash2 = hashCode(verificationCode2);
      const expiresAt2 = new Date(Date.now() + 15 * 60 * 1e3);
      const newUser = {
        id: userId,
        _id: userId,
        name: cleanName,
        email: cleanEmail,
        passwordHash: passwordHash2,
        role: "freelancer",
        avatar: DEFAULT_AVATAR,
        aiCreditsRemaining: PRO_PLAN_AI_CREDITS_LIMIT,
        isEmailVerified: false,
        emailVerificationCodeHash: codeHash2,
        emailVerificationExpiresAt: expiresAt2,
        emailVerificationAttempts: 0,
        emailVerificationLastSentAt: /* @__PURE__ */ new Date(),
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      memoryStore.users.push(newUser);
      const defaultProfile = {
        id: "prof_" + userId,
        userId,
        profession: "",
        bio: "",
        avatar: DEFAULT_AVATAR,
        experienceLevel: "mid",
        skills: [],
        toolsAndFrameworks: [],
        supportedWork: [],
        unsupportedWork: [],
        services: [],
        pricingRules: {
          minProjectPrice: 0,
          hourlyRate: 0,
          rushOrderMultiplier: 1,
          currency: "USD"
        },
        businessRules: [],
        maxRevisions: 0,
        depositPercentage: 0,
        communicationTone: "friendly",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      memoryStore.profiles.push(defaultProfile);
      await emailService.sendVerificationEmail(
        cleanEmail,
        verificationCode2,
        cleanName
      );
      res.status(201).json({
        success: true,
        requiresVerification: true,
        message: "Account created successfully! Please enter the 6-digit verification code sent to your email to activate your account.",
        data: {
          user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            avatar: newUser.avatar,
            aiCreditsRemaining: newUser.aiCreditsRemaining,
            isEmailVerified: false,
            createdAt: newUser.createdAt.toISOString(),
            updatedAt: newUser.updatedAt.toISOString()
          },
          email: newUser.email,
          requiresVerification: true
        }
      });
      return;
    }
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      res.status(400).json({ success: false, error: "User with this email already exists" });
      return;
    }
    const passwordHash = await hashPassword(password);
    const verificationCode = generate6DigitCode();
    const codeHash = hashCode(verificationCode);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1e3);
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role: "freelancer",
      avatar: DEFAULT_AVATAR,
      isEmailVerified: false,
      emailVerificationCodeHash: codeHash,
      emailVerificationExpiresAt: expiresAt,
      emailVerificationAttempts: 0,
      emailVerificationLastSentAt: /* @__PURE__ */ new Date()
    });
    await UserProfile.create({
      userId: user._id,
      profession: "",
      bio: "",
      avatar: DEFAULT_AVATAR,
      experienceLevel: "mid",
      skills: [],
      toolsAndFrameworks: [],
      supportedWork: [],
      unsupportedWork: [],
      services: [],
      pricingRules: {
        minProjectPrice: 0,
        hourlyRate: 0,
        rushOrderMultiplier: 1,
        currency: "USD"
      },
      businessRules: [],
      maxRevisions: 0,
      depositPercentage: 0,
      communicationTone: "friendly"
    });
    await emailService.sendVerificationEmail(
      cleanEmail,
      verificationCode,
      cleanName
    );
    res.status(201).json({
      success: true,
      requiresVerification: true,
      message: "Account created successfully! Please enter the 6-digit verification code sent to your email to activate your account.",
      data: {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar || DEFAULT_AVATAR,
          aiCreditsRemaining: user.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT,
          isEmailVerified: false,
          createdAt: user.createdAt.toISOString(),
          updatedAt: user.updatedAt.toISOString()
        },
        email: user.email,
        requiresVerification: true
      }
    });
  } catch (error) {
    next(error);
  }
}
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || "").toLowerCase().trim();
    if (isUsingMemoryDB()) {
      const user2 = memoryStore.users.find((u) => u.email === cleanEmail);
      if (!user2) {
        res.status(401).json({ success: false, error: "Invalid email or password" });
        return;
      }
      const isMatch2 = await comparePassword(password, user2.passwordHash);
      if (!isMatch2) {
        res.status(401).json({ success: false, error: "Invalid email or password" });
        return;
      }
      if (user2.isEmailVerified === false) {
        res.status(403).json({
          success: false,
          error: "EMAIL_NOT_VERIFIED",
          requiresVerification: true,
          email: user2.email,
          message: "Your email address has not been verified yet. Please enter the 6-digit verification code sent to your email to activate your account."
        });
        return;
      }
      const accessToken2 = signAccessToken({
        userId: user2.id,
        email: user2.email,
        role: user2.role
      });
      const refreshTokenValue2 = signRefreshToken({
        userId: user2.id,
        email: user2.email,
        role: user2.role
      });
      setRefreshTokenCookie(res, refreshTokenValue2);
      res.json({
        success: true,
        message: "Logged in successfully",
        data: {
          user: {
            id: user2.id,
            name: user2.name,
            email: user2.email,
            role: user2.role,
            avatar: user2.avatar || DEFAULT_AVATAR,
            aiCreditsRemaining: user2.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT,
            isEmailVerified: true,
            createdAt: user2.createdAt.toISOString(),
            updatedAt: user2.updatedAt.toISOString()
          },
          token: accessToken2,
          accessToken: accessToken2,
          refreshToken: refreshTokenValue2
        }
      });
      return;
    }
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      res.status(401).json({ success: false, error: "Invalid email or password" });
      return;
    }
    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ success: false, error: "Invalid email or password" });
      return;
    }
    if (user.isEmailVerified === false) {
      res.status(403).json({
        success: false,
        error: "EMAIL_NOT_VERIFIED",
        requiresVerification: true,
        email: user.email,
        message: "Your email address has not been verified yet. Please enter the 6-digit verification code sent to your email to activate your account."
      });
      return;
    }
    const accessToken = signAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    });
    const refreshTokenValue = signRefreshToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    });
    setRefreshTokenCookie(res, refreshTokenValue);
    res.json({
      success: true,
      message: "Logged in successfully",
      data: {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar || DEFAULT_AVATAR,
          aiCreditsRemaining: user.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT,
          isEmailVerified: true,
          createdAt: user.createdAt.toISOString(),
          updatedAt: user.updatedAt.toISOString()
        },
        token: accessToken,
        accessToken,
        refreshToken: refreshTokenValue
      }
    });
  } catch (error) {
    next(error);
  }
}
async function getMe(req, res, next) {
  try {
    const userId = req.userId;
    if (isUsingMemoryDB()) {
      const user2 = memoryStore.users.find((u) => u.id === userId);
      if (!user2) {
        res.status(404).json({ success: false, error: "User not found" });
        return;
      }
      res.json({
        success: true,
        data: {
          id: user2.id,
          name: user2.name,
          email: user2.email,
          role: user2.role,
          avatar: user2.avatar || DEFAULT_AVATAR,
          aiCreditsRemaining: user2.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT,
          isEmailVerified: user2.isEmailVerified ?? true,
          createdAt: user2.createdAt.toISOString(),
          updatedAt: user2.updatedAt.toISOString()
        }
      });
      return;
    }
    const user = await User.findById(userId).select("-passwordHash");
    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }
    res.json({
      success: true,
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || DEFAULT_AVATAR,
        aiCreditsRemaining: user.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT,
        isEmailVerified: user.isEmailVerified ?? true,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
}
async function refreshToken(req, res, next) {
  try {
    const token = extractRefreshToken(req);
    if (!token) {
      res.status(401).json({ success: false, error: "Refresh token is required" });
      return;
    }
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      res.status(401).json({ success: false, error: "Invalid or expired refresh token" });
      return;
    }
    revokeToken(token);
    let userExists = false;
    let userRole = payload.role || "freelancer";
    let userEmail = payload.email;
    if (isUsingMemoryDB()) {
      const user = memoryStore.users.find((u) => u.id === payload.userId);
      if (user) {
        userExists = true;
        userRole = user.role;
        userEmail = user.email;
      }
    } else {
      const user = await User.findById(payload.userId);
      if (user) {
        userExists = true;
        userRole = user.role;
        userEmail = user.email;
      }
    }
    if (!userExists) {
      res.status(401).json({ success: false, error: "User account no longer exists" });
      return;
    }
    const newAccessToken = signAccessToken({
      userId: payload.userId,
      email: userEmail,
      role: userRole
    });
    const newRefreshToken = signRefreshToken({
      userId: payload.userId,
      email: userEmail,
      role: userRole
    });
    setRefreshTokenCookie(res, newRefreshToken);
    res.json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        token: newAccessToken,
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    next(error);
  }
}
async function logout(req, res, next) {
  try {
    const token = extractRefreshToken(req);
    if (token) {
      revokeToken(token);
    }
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const accessToken = authHeader.split(" ")[1];
      if (accessToken) {
        revokeToken(accessToken);
      }
    }
    clearRefreshTokenCookie(res);
    res.json({
      success: true,
      message: "Logged out successfully"
    });
  } catch (error) {
    next(error);
  }
}
async function verifyEmail(req, res, next) {
  try {
    const { email, code } = req.body;
    const cleanEmail = (email || "").toLowerCase().trim();
    const cleanCode = (code || "").trim();
    if (!cleanEmail || !cleanCode) {
      res.status(400).json({
        success: false,
        error: "Email and 6-digit verification code are required."
      });
      return;
    }
    const codeHash = hashCode(cleanCode);
    if (isUsingMemoryDB()) {
      const user2 = memoryStore.users.find((u) => u.email === cleanEmail);
      if (!user2) {
        res.status(404).json({
          success: false,
          error: "No account found with this email address."
        });
        return;
      }
      if (user2.isEmailVerified === true) {
        res.status(400).json({
          success: false,
          error: "Account is already verified. You can sign in."
        });
        return;
      }
      if ((user2.emailVerificationAttempts || 0) >= 5) {
        res.status(429).json({
          success: false,
          error: "TOO_MANY_ATTEMPTS",
          message: "Too many failed verification attempts. Please request a new verification code."
        });
        return;
      }
      if (!user2.emailVerificationExpiresAt || new Date(user2.emailVerificationExpiresAt).getTime() < Date.now()) {
        res.status(400).json({
          success: false,
          error: "CODE_EXPIRED",
          message: "Verification code has expired. Please request a new code."
        });
        return;
      }
      if (user2.emailVerificationCodeHash !== codeHash) {
        user2.emailVerificationAttempts = (user2.emailVerificationAttempts || 0) + 1;
        const remaining = Math.max(0, 5 - user2.emailVerificationAttempts);
        res.status(400).json({
          success: false,
          error: "INVALID_CODE",
          message: remaining > 0 ? `Invalid verification code. ${remaining} attempt(s) remaining.` : "Too many failed attempts. Please request a new verification code."
        });
        return;
      }
      user2.isEmailVerified = true;
      user2.emailVerificationCodeHash = void 0;
      user2.emailVerificationExpiresAt = void 0;
      user2.emailVerificationAttempts = 0;
      user2.updatedAt = /* @__PURE__ */ new Date();
      const accessToken2 = signAccessToken({
        userId: user2.id,
        email: user2.email,
        role: user2.role
      });
      const refreshTokenValue2 = signRefreshToken({
        userId: user2.id,
        email: user2.email,
        role: user2.role
      });
      setRefreshTokenCookie(res, refreshTokenValue2);
      res.json({
        success: true,
        message: "Email successfully verified! Your account is now active.",
        data: {
          user: {
            id: user2.id,
            name: user2.name,
            email: user2.email,
            role: user2.role,
            avatar: user2.avatar || DEFAULT_AVATAR,
            aiCreditsRemaining: user2.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT,
            isEmailVerified: true,
            createdAt: user2.createdAt.toISOString(),
            updatedAt: user2.updatedAt.toISOString()
          },
          token: accessToken2,
          accessToken: accessToken2,
          refreshToken: refreshTokenValue2
        }
      });
      return;
    }
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      res.status(404).json({
        success: false,
        error: "No account found with this email address."
      });
      return;
    }
    if (user.isEmailVerified === true) {
      res.status(400).json({
        success: false,
        error: "Account is already verified. You can sign in."
      });
      return;
    }
    if ((user.emailVerificationAttempts || 0) >= 5) {
      res.status(429).json({
        success: false,
        error: "TOO_MANY_ATTEMPTS",
        message: "Too many failed verification attempts. Please request a new verification code."
      });
      return;
    }
    if (!user.emailVerificationExpiresAt || new Date(user.emailVerificationExpiresAt).getTime() < Date.now()) {
      res.status(400).json({
        success: false,
        error: "CODE_EXPIRED",
        message: "Verification code has expired. Please request a new code."
      });
      return;
    }
    if (user.emailVerificationCodeHash !== codeHash) {
      user.emailVerificationAttempts = (user.emailVerificationAttempts || 0) + 1;
      await user.save();
      const remaining = Math.max(0, 5 - user.emailVerificationAttempts);
      res.status(400).json({
        success: false,
        error: "INVALID_CODE",
        message: remaining > 0 ? `Invalid verification code. ${remaining} attempt(s) remaining.` : "Too many failed attempts. Please request a new verification code."
      });
      return;
    }
    user.isEmailVerified = true;
    user.emailVerificationCodeHash = void 0;
    user.emailVerificationExpiresAt = void 0;
    user.emailVerificationAttempts = 0;
    await user.save();
    const accessToken = signAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    });
    const refreshTokenValue = signRefreshToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    });
    setRefreshTokenCookie(res, refreshTokenValue);
    res.json({
      success: true,
      message: "Email successfully verified! Your account is now active.",
      data: {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar || DEFAULT_AVATAR,
          aiCreditsRemaining: user.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT,
          isEmailVerified: true,
          createdAt: user.createdAt.toISOString(),
          updatedAt: user.updatedAt.toISOString()
        },
        token: accessToken,
        accessToken,
        refreshToken: refreshTokenValue
      }
    });
  } catch (error) {
    next(error);
  }
}
async function resendVerification(req, res, next) {
  try {
    const { email } = req.body;
    const cleanEmail = (email || "").toLowerCase().trim();
    if (!cleanEmail) {
      res.status(400).json({ success: false, error: "Email address is required." });
      return;
    }
    let user = null;
    if (isUsingMemoryDB()) {
      user = memoryStore.users.find((u) => u.email === cleanEmail);
    } else {
      user = await User.findOne({ email: cleanEmail });
    }
    if (!user) {
      res.status(404).json({
        success: false,
        error: "No account found with this email address."
      });
      return;
    }
    if (user.isEmailVerified === true) {
      res.status(400).json({
        success: false,
        error: "Account is already verified. Please sign in."
      });
      return;
    }
    if (user.emailVerificationLastSentAt) {
      const elapsed = Date.now() - new Date(user.emailVerificationLastSentAt).getTime();
      if (elapsed < 60 * 1e3) {
        const waitSec = Math.ceil((60 * 1e3 - elapsed) / 1e3);
        res.status(429).json({
          success: false,
          error: "RATE_LIMIT_COOLDOWN",
          message: `Please wait ${waitSec} second(s) before requesting another verification code.`,
          retryAfter: waitSec
        });
        return;
      }
    }
    const verificationCode = generate6DigitCode();
    const codeHash = hashCode(verificationCode);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1e3);
    user.emailVerificationCodeHash = codeHash;
    user.emailVerificationExpiresAt = expiresAt;
    user.emailVerificationAttempts = 0;
    user.emailVerificationLastSentAt = /* @__PURE__ */ new Date();
    if (!isUsingMemoryDB()) {
      await user.save();
    }
    await emailService.sendVerificationEmail(
      user.email,
      verificationCode,
      user.name
    );
    res.json({
      success: true,
      message: "A new 6-digit verification code has been sent to your email."
    });
  } catch (error) {
    next(error);
  }
}
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const cleanEmail = (email || "").toLowerCase().trim();
    if (!cleanEmail) {
      res.status(400).json({ success: false, error: "Email address is required." });
      return;
    }
    let user = null;
    if (isUsingMemoryDB()) {
      user = memoryStore.users.find((u) => u.email === cleanEmail);
    } else {
      user = await User.findOne({ email: cleanEmail });
    }
    if (!user) {
      res.json({
        success: true,
        message: "If an account exists with this email address, a password reset link has been sent."
      });
      return;
    }
    if (user.passwordResetLastRequestedAt) {
      const elapsed = Date.now() - new Date(user.passwordResetLastRequestedAt).getTime();
      if (elapsed < 60 * 1e3) {
        const waitSec = Math.ceil((60 * 1e3 - elapsed) / 1e3);
        res.status(429).json({
          success: false,
          error: "RATE_LIMIT_COOLDOWN",
          message: `Please wait ${waitSec} second(s) before requesting another reset link.`,
          retryAfter: waitSec
        });
        return;
      }
    }
    const rawToken = import_crypto.default.randomBytes(32).toString("hex");
    const tokenHash = hashCode(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1e3);
    user.passwordResetTokenHash = tokenHash;
    user.passwordResetExpiresAt = expiresAt;
    user.passwordResetUsed = false;
    user.passwordResetLastRequestedAt = /* @__PURE__ */ new Date();
    if (!isUsingMemoryDB()) {
      await user.save();
    }
    const host = req.get("host") || "localhost:3002";
    const protocol = req.protocol === "https" || req.get("x-forwarded-proto") === "https" ? "https" : "http";
    const baseUrl = process.env.APP_URL || `${protocol}://${host}`;
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}&email=${encodeURIComponent(user.email)}`;
    await emailService.sendPasswordResetEmail(user.email, resetUrl, user.name);
    res.json({
      success: true,
      message: "If an account exists with this email address, a password reset link has been sent."
    });
  } catch (error) {
    next(error);
  }
}
async function verifyResetToken(req, res, next) {
  try {
    const token = typeof req.query.token === "string" ? req.query.token.trim() : "";
    const email = typeof req.query.email === "string" ? req.query.email.toLowerCase().trim() : "";
    if (!token || !email) {
      res.status(400).json({
        success: false,
        valid: false,
        error: "Token and email parameters are required."
      });
      return;
    }
    const tokenHash = hashCode(token);
    let user = null;
    if (isUsingMemoryDB()) {
      user = memoryStore.users.find((u) => u.email === email);
    } else {
      user = await User.findOne({ email });
    }
    console.log("RESET TOKEN DEBUG:", {
      email,
      tokenReceived: !!token,
      tokenLength: token.length,
      tokenHash,
      userFound: !!user,
      storedTokenHash: user?.passwordResetTokenHash,
      tokenMatch: user?.passwordResetTokenHash === tokenHash,
      passwordResetUsed: user?.passwordResetUsed,
      expiresAt: user?.passwordResetExpiresAt,
      now: /* @__PURE__ */ new Date()
    });
    if (!user || !user.passwordResetTokenHash || user.passwordResetTokenHash !== tokenHash || user.passwordResetUsed === true || !user.passwordResetExpiresAt || new Date(user.passwordResetExpiresAt).getTime() < Date.now()) {
      res.status(400).json({
        success: false,
        valid: false,
        error: "Password reset link is invalid, expired, or has already been used."
      });
      return;
    }
    res.json({
      success: true,
      valid: true,
      message: "Reset token is valid."
    });
  } catch (error) {
    next(error);
  }
}
async function resetPassword(req, res, next) {
  try {
    const { email, token, password } = req.body;
    const cleanEmail = (email || "").toLowerCase().trim();
    const cleanToken = (token || "").trim();
    if (!cleanEmail || !cleanToken || !password) {
      res.status(400).json({
        success: false,
        error: "Email, reset token, and new password are required."
      });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({
        success: false,
        error: "Password must be at least 6 characters long."
      });
      return;
    }
    const tokenHash = hashCode(cleanToken);
    let user = null;
    if (isUsingMemoryDB()) {
      user = memoryStore.users.find((u) => u.email === cleanEmail);
    } else {
      user = await User.findOne({ email: cleanEmail });
    }
    if (!user || !user.passwordResetTokenHash || user.passwordResetTokenHash !== tokenHash || user.passwordResetUsed === true || !user.passwordResetExpiresAt || new Date(user.passwordResetExpiresAt).getTime() < Date.now()) {
      res.status(400).json({
        success: false,
        error: "Password reset link is invalid, expired, or has already been used. Please request a new one."
      });
      return;
    }
    const newPasswordHash = await hashPassword(password);
    user.passwordHash = newPasswordHash;
    user.passwordResetUsed = true;
    user.passwordResetTokenHash = void 0;
    user.passwordResetExpiresAt = void 0;
    user.isEmailVerified = true;
    user.updatedAt = /* @__PURE__ */ new Date();
    if (!isUsingMemoryDB()) {
      await user.save();
    }
    res.json({
      success: true,
      message: "Your password has been successfully reset! You can now log in with your new password."
    });
  } catch (error) {
    next(error);
  }
}

// src/server/middleware/auth.ts
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      error: "Authentication token missing or invalid format"
    });
    return;
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyToken(token);
    req.userId = payload.userId;
    req.userRole = payload.role;
    req.userEmail = payload.email;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: "Invalid or expired authentication token"
    });
  }
}

// src/server/middleware/validate.ts
var import_zod = require("zod");
function validateRequest(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof import_zod.ZodError) {
        res.status(400).json({
          success: false,
          error: "Validation Error",
          details: error.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message
          }))
        });
        return;
      }
      next(error);
    }
  };
}

// src/server/validations/schemas.ts
var import_zod2 = require("zod");
var registerSchema = import_zod2.z.object({
  name: import_zod2.z.string().min(2, "Name must be at least 2 characters"),
  email: import_zod2.z.string().email("Invalid email address"),
  password: import_zod2.z.string().min(6, "Password must be at least 6 characters")
});
var loginSchema = import_zod2.z.object({
  email: import_zod2.z.string().email("Invalid email address"),
  password: import_zod2.z.string().min(1, "Password is required")
});
var verifyEmailSchema = import_zod2.z.object({
  email: import_zod2.z.string().email("Invalid email address"),
  code: import_zod2.z.string().regex(/^\d{6}$/, "Verification code must be a 6-digit number")
});
var resendVerificationSchema = import_zod2.z.object({
  email: import_zod2.z.string().email("Invalid email address")
});
var forgotPasswordSchema = import_zod2.z.object({
  email: import_zod2.z.string().email("Invalid email address")
});
var resetPasswordSchema = import_zod2.z.object({
  email: import_zod2.z.string().email("Invalid email address"),
  token: import_zod2.z.string().min(1, "Reset token is required"),
  password: import_zod2.z.string().min(6, "Password must be at least 6 characters")
});
var updateProfileSchema = import_zod2.z.object({
  name: import_zod2.z.string().min(1).optional(),
  avatar: import_zod2.z.string().optional(),
  profession: import_zod2.z.string().optional(),
  professions: import_zod2.z.array(import_zod2.z.string()).optional(),
  categories: import_zod2.z.array(import_zod2.z.string()).optional(),
  specializations: import_zod2.z.array(import_zod2.z.string()).optional(),
  experienceLevel: import_zod2.z.enum(["junior", "mid", "senior", "expert"]).optional(),
  bio: import_zod2.z.string().optional(),
  skills: import_zod2.z.array(import_zod2.z.string()).optional(),
  toolsAndFrameworks: import_zod2.z.array(import_zod2.z.string()).optional(),
  supportedWork: import_zod2.z.array(import_zod2.z.string()).optional(),
  unsupportedWork: import_zod2.z.array(import_zod2.z.string()).optional(),
  services: import_zod2.z.array(
    import_zod2.z.object({
      id: import_zod2.z.string().optional(),
      _id: import_zod2.z.string().optional(),
      name: import_zod2.z.string().min(1, "Service name is required"),
      description: import_zod2.z.string().optional(),
      basePrice: import_zod2.z.number().nonnegative(),
      currency: import_zod2.z.string().default("USD"),
      pricingModel: import_zod2.z.enum(["fixed", "hourly", "starting_at"]),
      deliveryDays: import_zod2.z.number().nonnegative().optional(),
      deliverables: import_zod2.z.array(import_zod2.z.string()).optional()
    })
  ).optional(),
  pricingRules: import_zod2.z.object({
    minProjectPrice: import_zod2.z.number().nonnegative().optional(),
    maxProjectPrice: import_zod2.z.number().nonnegative().optional(),
    hourlyRate: import_zod2.z.number().nonnegative().optional(),
    rushOrderMultiplier: import_zod2.z.number().positive().optional(),
    currency: import_zod2.z.string().optional()
  }).optional(),
  businessRules: import_zod2.z.array(import_zod2.z.string()).optional(),
  maxRevisions: import_zod2.z.number().nonnegative().optional(),
  depositPercentage: import_zod2.z.number().min(0).max(100).optional(),
  communicationTone: import_zod2.z.enum(["formal", "friendly", "concise", "detailed"]).optional(),
  followUpThresholdDays: import_zod2.z.number().int().min(1).max(30).optional()
});
var baseInquirySchema = import_zod2.z.object({
  clientId: import_zod2.z.string().optional(),
  clientName: import_zod2.z.string().min(1, "Client name is required"),
  clientEmail: import_zod2.z.string().email().optional().or(import_zod2.z.literal("")),
  subject: import_zod2.z.string().optional(),
  projectName: import_zod2.z.string().optional(),
  deliveryDate: import_zod2.z.string().optional(),
  rawMessage: import_zod2.z.string().optional(),
  sourceChannel: import_zod2.z.string().optional(),
  sourceType: import_zod2.z.enum(["screenshot", "text"]).optional().default("text"),
  screenshotData: import_zod2.z.string().optional(),
  screenshotMimeType: import_zod2.z.string().optional(),
  extractedMessageText: import_zod2.z.string().optional()
});
var createInquirySchema = baseInquirySchema.refine(
  (data) => {
    if (data.sourceType === "screenshot") {
      return Boolean(data.screenshotData && data.screenshotData.length > 0);
    }
    return Boolean(data.rawMessage && data.rawMessage.trim().length >= 3);
  },
  {
    message: "Either a valid screenshot or raw message text (min 3 chars) is required.",
    path: ["rawMessage"]
  }
);
var updateInquirySchema = baseInquirySchema.partial().extend({
  status: import_zod2.z.enum(["new", "analyzed", "replied", "converted", "declined", "archived"]).optional(),
  read: import_zod2.z.boolean().optional(),
  readAt: import_zod2.z.union([import_zod2.z.string(), import_zod2.z.date()]).optional(),
  starred: import_zod2.z.boolean().optional(),
  starredAt: import_zod2.z.union([import_zod2.z.string(), import_zod2.z.date()]).optional(),
  draft: import_zod2.z.string().optional(),
  sentReply: import_zod2.z.string().optional(),
  selectedTone: import_zod2.z.enum(["friendly", "formal", "concise", "detailed"]).optional(),
  analysisResult: import_zod2.z.any().optional(),
  conversationHistory: import_zod2.z.array(import_zod2.z.any()).optional()
});
var createTemplateSchema = import_zod2.z.object({
  title: import_zod2.z.string().min(1, "Template title is required").max(120),
  description: import_zod2.z.string().max(300).optional(),
  content: import_zod2.z.string().min(1, "Template content is required"),
  category: import_zod2.z.string().min(1, "Category is required")
});
var updateTemplateSchema = createTemplateSchema.partial();

// src/server/routes/authRoutes.ts
var router = (0, import_express.Router)();
router.post("/register", authRateLimiter, validateRequest(registerSchema), register);
router.post("/login", authRateLimiter, validateRequest(loginSchema), login);
router.post("/verify-email", verificationRateLimiter, validateRequest(verifyEmailSchema), verifyEmail);
router.post("/resend-verification", verificationRateLimiter, validateRequest(resendVerificationSchema), resendVerification);
router.post("/forgot-password", passwordResetRateLimiter, validateRequest(forgotPasswordSchema), forgotPassword);
router.get("/verify-reset-token", verifyResetToken);
router.post("/reset-password", passwordResetRateLimiter, validateRequest(resetPasswordSchema), resetPassword);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.get("/me", authMiddleware, getMe);
var authRoutes_default = router;

// src/server/routes/profileRoutes.ts
var import_express2 = require("express");

// src/server/controllers/profileController.ts
init_User();
init_types();
async function getProfile(req, res, next) {
  try {
    const userId = req.userId;
    if (isUsingMemoryDB()) {
      let profile2 = memoryStore.profiles.find((p) => p.userId === userId);
      const user2 = memoryStore.users.find((u) => u.id === userId);
      if (!profile2) {
        profile2 = {
          id: "prof_" + userId,
          userId,
          profession: "",
          professions: [],
          categories: [],
          specializations: [],
          experienceLevel: "mid",
          bio: "",
          avatar: user2?.avatar || DEFAULT_AVATAR,
          skills: [],
          toolsAndFrameworks: [],
          supportedWork: [],
          unsupportedWork: [],
          services: [],
          pricingRules: {
            minProjectPrice: 0,
            hourlyRate: 0,
            rushOrderMultiplier: 1,
            currency: "USD"
          },
          businessRules: [],
          maxRevisions: 0,
          depositPercentage: 0,
          communicationTone: "friendly",
          followUpThresholdDays: 3,
          createdAt: /* @__PURE__ */ new Date(),
          updatedAt: /* @__PURE__ */ new Date()
        };
        memoryStore.profiles.push(profile2);
      }
      res.json({
        success: true,
        data: {
          ...profile2,
          followUpThresholdDays: typeof profile2.followUpThresholdDays === "number" && profile2.followUpThresholdDays >= 1 ? profile2.followUpThresholdDays : 3,
          avatar: profile2.avatar || user2?.avatar || DEFAULT_AVATAR,
          name: user2?.name || "Freelancer"
        }
      });
      return;
    }
    let profile = await UserProfile.findOne({ userId });
    const user = await User.findById(userId);
    if (!profile) {
      profile = await UserProfile.create({
        userId,
        profession: "",
        professions: [],
        categories: [],
        specializations: [],
        experienceLevel: "mid",
        bio: "",
        avatar: user?.avatar || DEFAULT_AVATAR,
        skills: [],
        toolsAndFrameworks: [],
        supportedWork: [],
        unsupportedWork: [],
        services: [],
        pricingRules: {
          minProjectPrice: 0,
          hourlyRate: 0,
          rushOrderMultiplier: 1,
          currency: "USD"
        },
        businessRules: [],
        maxRevisions: 0,
        depositPercentage: 0,
        communicationTone: "friendly",
        followUpThresholdDays: 3
      });
    }
    const profileObj = profile.toObject();
    res.json({
      success: true,
      data: {
        ...profileObj,
        followUpThresholdDays: typeof profileObj.followUpThresholdDays === "number" && profileObj.followUpThresholdDays >= 1 ? profileObj.followUpThresholdDays : 3,
        avatar: profileObj.avatar || user?.avatar || DEFAULT_AVATAR,
        name: user?.name || "Freelancer"
      }
    });
  } catch (error) {
    next(error);
  }
}
async function updateProfile(req, res, next) {
  try {
    const userId = req.userId;
    const { name, ...profileUpdates } = req.body;
    if (isUsingMemoryDB()) {
      const user = memoryStore.users.find((u) => u.id === userId);
      if (user) {
        if (name) user.name = name;
        if (profileUpdates.avatar !== void 0) user.avatar = profileUpdates.avatar;
        user.updatedAt = /* @__PURE__ */ new Date();
      }
      let profile2 = memoryStore.profiles.find((p) => p.userId === userId);
      if (!profile2) {
        profile2 = {
          id: "prof_" + userId,
          userId,
          avatar: profileUpdates.avatar || user?.avatar || DEFAULT_AVATAR,
          ...profileUpdates,
          updatedAt: /* @__PURE__ */ new Date()
        };
        memoryStore.profiles.push(profile2);
      } else {
        Object.assign(profile2, profileUpdates, { updatedAt: /* @__PURE__ */ new Date() });
      }
      const updatedUser2 = memoryStore.users.find((u) => u.id === userId);
      res.json({
        success: true,
        message: "Profile updated successfully",
        data: {
          ...profile2,
          followUpThresholdDays: typeof profile2.followUpThresholdDays === "number" && profile2.followUpThresholdDays >= 1 ? profile2.followUpThresholdDays : 3,
          avatar: profile2.avatar || updatedUser2?.avatar || DEFAULT_AVATAR,
          name: updatedUser2?.name || name
        }
      });
      return;
    }
    const userUpdates = {};
    if (name) userUpdates.name = name;
    if (profileUpdates.avatar !== void 0) userUpdates.avatar = profileUpdates.avatar;
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(userId, userUpdates);
    }
    const profile = await UserProfile.findOneAndUpdate(
      { userId },
      { $set: profileUpdates },
      { new: true, upsert: true, runValidators: true }
    );
    const updatedUser = await User.findById(userId);
    const profileObj = profile.toObject();
    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        ...profileObj,
        followUpThresholdDays: typeof profileObj.followUpThresholdDays === "number" && profileObj.followUpThresholdDays >= 1 ? profileObj.followUpThresholdDays : 3,
        avatar: profileObj.avatar || updatedUser?.avatar || DEFAULT_AVATAR,
        name: updatedUser?.name || name
      }
    });
  } catch (error) {
    next(error);
  }
}

// src/server/routes/profileRoutes.ts
var router2 = (0, import_express2.Router)();
router2.get("/", authMiddleware, getProfile);
router2.put("/", authMiddleware, validateRequest(updateProfileSchema), updateProfile);
var profileRoutes_default = router2;

// src/server/routes/analyticsRoutes.ts
var import_express3 = require("express");

// src/server/controllers/analyticsController.ts
var import_zod3 = require("zod");
var import_mongoose6 = __toESM(require("mongoose"), 1);

// src/server/models/Inquiry.ts
var import_mongoose4 = __toESM(require("mongoose"), 1);
var InquirySchema = new import_mongoose4.Schema(
  {
    userId: {
      type: import_mongoose4.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    clientId: {
      type: import_mongoose4.Schema.Types.ObjectId,
      ref: "Client",
      index: true
    },
    clientName: {
      type: String,
      required: true,
      trim: true
    },
    clientEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    subject: {
      type: String,
      trim: true,
      default: "New Client Project Inquiry"
    },
    projectName: {
      type: String,
      trim: true
    },
    deliveryDate: {
      type: String,
      trim: true
    },
    rawMessage: {
      type: String,
      required: true
    },
    sourceChannel: {
      type: String,
      default: "Fiverr"
    },
    sourceType: {
      type: String,
      enum: ["screenshot", "text"],
      default: "text"
    },
    screenshotData: {
      type: String,
      default: ""
    },
    screenshotMimeType: {
      type: String,
      default: ""
    },
    clientAttachments: {
      type: [import_mongoose4.Schema.Types.Mixed],
      default: []
    },
    conversationHistory: {
      type: [import_mongoose4.Schema.Types.Mixed],
      default: []
    },
    extractedMessageText: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["new", "analyzed", "replied", "converted", "declined", "archived"],
      default: "new",
      index: true
    },
    read: {
      type: Boolean,
      default: false,
      index: true
    },
    readAt: {
      type: Date
    },
    starred: {
      type: Boolean,
      default: false,
      index: true
    },
    starredAt: {
      type: Date
    },
    draft: {
      type: String,
      default: ""
    },
    sentReply: {
      type: String,
      default: ""
    },
    selectedTone: {
      type: String,
      enum: ["friendly", "formal", "concise", "detailed"],
      default: "friendly"
    },
    analysisResult: {
      type: import_mongoose4.Schema.Types.Mixed,
      default: null
    },
    analysisHistory: {
      type: [import_mongoose4.Schema.Types.Mixed],
      default: []
    },
    analyzedScreenshots: {
      type: [import_mongoose4.Schema.Types.Mixed],
      default: []
    }
  },
  {
    timestamps: true
  }
);
InquirySchema.index({ userId: 1, status: 1 });
InquirySchema.index({ userId: 1, read: 1 });
InquirySchema.index({ userId: 1, starred: 1 });
InquirySchema.index({ userId: 1, createdAt: -1 });
InquirySchema.index({ userId: 1, clientId: 1, subject: 1 });
InquirySchema.index({ userId: 1, clientEmail: 1, subject: 1 });
var Inquiry = import_mongoose4.default.model("Inquiry", InquirySchema);

// src/server/controllers/analyticsController.ts
init_User();

// src/server/models/Template.ts
var import_mongoose5 = __toESM(require("mongoose"), 1);
var TemplateSchema = new import_mongoose5.Schema(
  {
    userId: {
      type: import_mongoose5.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    content: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: "Custom"
    }
  },
  {
    timestamps: true
  }
);
TemplateSchema.index({ userId: 1, category: 1 });
TemplateSchema.index({ userId: 1, updatedAt: -1 });
var Template = import_mongoose5.default.model("Template", TemplateSchema);

// src/server/controllers/analyticsController.ts
init_planConfig();
var analyticsQuerySchema = import_zod3.z.object({
  period: import_zod3.z.enum(["7d", "30d", "90d", "year", "all", "custom"]).optional().default("30d"),
  startDate: import_zod3.z.string().optional(),
  endDate: import_zod3.z.string().optional()
});
function generateDateBuckets(period, startDate, endDate) {
  const now = /* @__PURE__ */ new Date();
  let cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3);
  let maxDate = new Date(now.getTime() + 24 * 60 * 60 * 1e3);
  const buckets = [];
  if (period === "7d") {
    cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1e3);
    cutoffDate.setHours(0, 0, 0, 0);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1e3);
      d.setHours(0, 0, 0, 0);
      const nextD = new Date(d.getTime() + 24 * 60 * 60 * 1e3);
      buckets.push({
        date: d.toISOString().split("T")[0],
        label: d.toLocaleDateString(void 0, { weekday: "short", month: "numeric", day: "numeric" }),
        startTime: d.getTime(),
        endTime: nextD.getTime(),
        inquiries: 0,
        replies: 0
      });
    }
  } else if (period === "30d") {
    cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3);
    cutoffDate.setHours(0, 0, 0, 0);
    for (let i = 29; i >= 0; i -= 2) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1e3);
      d.setHours(0, 0, 0, 0);
      const nextD = new Date(d.getTime() + 2 * 24 * 60 * 60 * 1e3);
      buckets.push({
        date: d.toISOString().split("T")[0],
        label: d.toLocaleDateString(void 0, { month: "short", day: "numeric" }),
        startTime: d.getTime(),
        endTime: nextD.getTime(),
        inquiries: 0,
        replies: 0
      });
    }
  } else if (period === "90d") {
    cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1e3);
    cutoffDate.setHours(0, 0, 0, 0);
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1e3);
      d.setHours(0, 0, 0, 0);
      const nextD = new Date(d.getTime() + 7 * 24 * 60 * 60 * 1e3);
      buckets.push({
        date: d.toISOString().split("T")[0],
        label: d.toLocaleDateString(void 0, { month: "short", day: "numeric" }),
        startTime: d.getTime(),
        endTime: nextD.getTime(),
        inquiries: 0,
        replies: 0
      });
    }
  } else if (period === "year") {
    const currentYear = now.getFullYear();
    cutoffDate = new Date(currentYear, 0, 1, 0, 0, 0, 0);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (let m = 0; m <= now.getMonth(); m++) {
      const d = new Date(currentYear, m, 1, 0, 0, 0, 0);
      const nextD = new Date(currentYear, m + 1, 1, 0, 0, 0, 0);
      buckets.push({
        date: `${currentYear}-${String(m + 1).padStart(2, "0")}-01`,
        label: monthNames[m],
        startTime: d.getTime(),
        endTime: nextD.getTime(),
        inquiries: 0,
        replies: 0
      });
    }
  } else if (period === "custom" && startDate) {
    cutoffDate = new Date(startDate);
    maxDate = endDate ? new Date(endDate) : now;
    maxDate.setHours(23, 59, 59, 999);
    const rangeDays = Math.max(1, Math.ceil((maxDate.getTime() - cutoffDate.getTime()) / (24 * 60 * 60 * 1e3)));
    const stepDays = Math.max(1, Math.ceil(rangeDays / 10));
    for (let t = cutoffDate.getTime(); t <= maxDate.getTime(); t += stepDays * 24 * 60 * 60 * 1e3) {
      const d = new Date(t);
      const nextD = new Date(Math.min(maxDate.getTime(), t + stepDays * 24 * 60 * 60 * 1e3));
      buckets.push({
        date: d.toISOString().split("T")[0],
        label: d.toLocaleDateString(void 0, { month: "short", day: "numeric" }),
        startTime: d.getTime(),
        endTime: nextD.getTime(),
        inquiries: 0,
        replies: 0
      });
    }
  } else {
    cutoffDate = /* @__PURE__ */ new Date(0);
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 30 * 24 * 60 * 60 * 1e3);
      d.setHours(0, 0, 0, 0);
      const nextD = new Date(d.getTime() + 30 * 24 * 60 * 60 * 1e3);
      buckets.push({
        date: d.toISOString().split("T")[0],
        label: d.toLocaleDateString(void 0, { month: "short", year: "2-digit" }),
        startTime: d.getTime(),
        endTime: nextD.getTime(),
        inquiries: 0,
        replies: 0
      });
    }
  }
  return { cutoffDate, maxDate, buckets };
}
async function getAnalytics(req, res, next) {
  try {
    const parseResult = analyticsQuerySchema.safeParse(req.query);
    if (!parseResult.success) {
      res.status(400).json({
        success: false,
        error: "INVALID_QUERY_PARAMS",
        message: "Invalid query parameters",
        details: parseResult.error.format()
      });
      return;
    }
    const { period, startDate, endDate } = parseResult.data;
    const userId = req.userId;
    const { cutoffDate, maxDate, buckets } = generateDateBuckets(period, startDate, endDate);
    if (isUsingMemoryDB()) {
      const allUserInquiries = memoryStore.inquiries.filter((inq) => inq.userId === userId);
      const userObj = memoryStore.users.find((u) => u.id === userId || u._id === userId);
      const userTemplates = memoryStore.templates.filter((t) => t.userId === userId);
      const inquiries = allUserInquiries.filter((inq) => {
        const inqTime = new Date(inq.createdAt).getTime();
        return inqTime >= cutoffDate.getTime() && inqTime <= maxDate.getTime();
      });
      const totalInquiries2 = inquiries.length;
      const inquiriesByStatus2 = {
        new: 0,
        analyzed: 0,
        replied: 0,
        converted: 0,
        declined: 0,
        archived: 0
      };
      const capabilityBreakdown2 = {
        supported: 0,
        partially_supported: 0,
        not_supported: 0,
        unassigned: 0
      };
      let totalMin2 = 0;
      let totalMax2 = 0;
      let aiAnalysesCompleted2 = 0;
      let aiRepliesGenerated2 = 0;
      let aiAssistedRepliesCount2 = 0;
      const channelStatsMap2 = {};
      const responseTimesInMinutes2 = [];
      for (const inq of inquiries) {
        const inqCreatedTime = new Date(inq.createdAt).getTime();
        for (const bucket of buckets) {
          if (inqCreatedTime >= bucket.startTime && inqCreatedTime < bucket.endTime) {
            bucket.inquiries++;
            break;
          }
        }
        const st = inq.status || "new";
        if (inquiriesByStatus2[st] !== void 0) {
          inquiriesByStatus2[st]++;
        } else {
          inquiriesByStatus2.new++;
        }
        const isReplied = inq.status === "replied" || inq.status === "converted" || Boolean(inq.sentReply && inq.sentReply.trim().length > 0) || Boolean(inq.conversationHistory?.some((m) => m.sender === "freelancer"));
        const hasAnalysis = Boolean(inq.analysisResult && Object.keys(inq.analysisResult).length > 0);
        if (hasAnalysis || inq.status !== "new") {
          aiAnalysesCompleted2++;
        }
        if (inq.draft || inq.sentReply || inq.analysisResult?.suggestedReplies && inq.analysisResult.suggestedReplies.length > 0) {
          aiRepliesGenerated2++;
        }
        if (isReplied && hasAnalysis) {
          aiAssistedRepliesCount2++;
        }
        if (isReplied) {
          let firstReplyTime = null;
          if (Array.isArray(inq.conversationHistory) && inq.conversationHistory.length > 0) {
            const firstFreelancerMsg = inq.conversationHistory.find(
              (m) => m.sender === "freelancer" && m.createdAt
            );
            if (firstFreelancerMsg && firstFreelancerMsg.createdAt) {
              firstReplyTime = new Date(firstFreelancerMsg.createdAt).getTime();
            }
          }
          if (!firstReplyTime && inq.updatedAt && (inq.status === "replied" || inq.sentReply)) {
            firstReplyTime = new Date(inq.updatedAt).getTime();
          }
          if (firstReplyTime && firstReplyTime >= inqCreatedTime) {
            const diffMin = Math.max(1, Math.round((firstReplyTime - inqCreatedTime) / (60 * 1e3)));
            responseTimesInMinutes2.push(diffMin);
            for (const bucket of buckets) {
              if (firstReplyTime >= bucket.startTime && firstReplyTime < bucket.endTime) {
                bucket.replies++;
                break;
              }
            }
          }
        }
        if (inq.analysisResult && inq.analysisResult.capability) {
          const cap = inq.analysisResult.capability;
          if (capabilityBreakdown2[cap] !== void 0) {
            capabilityBreakdown2[cap]++;
          } else {
            capabilityBreakdown2.unassigned++;
          }
        } else {
          capabilityBreakdown2.unassigned++;
        }
        if (inq.analysisResult?.pricingEstimate) {
          totalMin2 += Number(inq.analysisResult.pricingEstimate.minPrice || 0);
          totalMax2 += Number(inq.analysisResult.pricingEstimate.maxPrice || 0);
        }
        const channel = (inq.sourceChannel || "Direct/Other").trim();
        if (!channelStatsMap2[channel]) {
          channelStatsMap2[channel] = { inquiries: 0, replied: 0, converted: 0 };
        }
        channelStatsMap2[channel].inquiries++;
        if (isReplied) channelStatsMap2[channel].replied++;
        if (inq.status === "converted") channelStatsMap2[channel].converted++;
      }
      const repliedCount2 = inquiriesByStatus2.replied + inquiriesByStatus2.converted;
      const pendingCount2 = inquiriesByStatus2.new + inquiriesByStatus2.analyzed;
      const responseRate2 = totalInquiries2 > 0 ? Number((repliedCount2 / totalInquiries2 * 100).toFixed(1)) : 0;
      const conversionRate2 = totalInquiries2 > 0 ? Number((inquiriesByStatus2.converted / totalInquiries2 * 100).toFixed(1)) : 0;
      const hasReliableResponseTime2 = responseTimesInMinutes2.length > 0;
      const averageMinutes2 = hasReliableResponseTime2 ? Math.round(responseTimesInMinutes2.reduce((a, b) => a + b, 0) / responseTimesInMinutes2.length) : null;
      const fastestMinutes2 = hasReliableResponseTime2 ? Math.min(...responseTimesInMinutes2) : null;
      const slowestMinutes2 = hasReliableResponseTime2 ? Math.max(...responseTimesInMinutes2) : null;
      const responseTimeDistribution2 = {
        under1h: responseTimesInMinutes2.filter((m) => m < 60).length,
        between1hAnd6h: responseTimesInMinutes2.filter((m) => m >= 60 && m < 360).length,
        between6hAnd24h: responseTimesInMinutes2.filter((m) => m >= 360 && m < 1440).length,
        over24h: responseTimesInMinutes2.filter((m) => m >= 1440).length
      };
      const remainingCredits2 = userObj?.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT;
      const totalCredits2 = PRO_PLAN_AI_CREDITS_LIMIT;
      const usedCredits2 = Math.max(0, totalCredits2 - remainingCredits2);
      const usagePercentage2 = Number((usedCredits2 / totalCredits2 * 100).toFixed(1));
      const sourcePerformance2 = Object.entries(channelStatsMap2).map(([source, stats]) => ({
        source,
        inquiries: stats.inquiries,
        replied: stats.replied,
        converted: stats.converted,
        responseRate: stats.inquiries > 0 ? Number((stats.replied / stats.inquiries * 100).toFixed(1)) : 0,
        percentage: totalInquiries2 > 0 ? Number((stats.inquiries / totalInquiries2 * 100).toFixed(1)) : 0
      })).sort((a, b) => b.inquiries - a.inquiries);
      const channelDistribution2 = sourcePerformance2.map((s) => ({
        channel: s.source,
        count: s.inquiries,
        percentage: s.percentage
      }));
      const aiAssistedReplyRate2 = repliedCount2 > 0 ? Number((aiAssistedRepliesCount2 / repliedCount2 * 100).toFixed(1)) : 0;
      const analyticsData2 = {
        period,
        startDate: cutoffDate.toISOString(),
        endDate: maxDate.toISOString(),
        totalInquiries: totalInquiries2,
        repliedCount: repliedCount2,
        pendingCount: pendingCount2,
        responseRate: responseRate2,
        conversionRate: conversionRate2,
        responseTime: {
          averageMinutes: averageMinutes2,
          fastestMinutes: fastestMinutes2,
          slowestMinutes: slowestMinutes2,
          hasReliableData: hasReliableResponseTime2,
          distribution: responseTimeDistribution2
        },
        inquiriesByStatus: inquiriesByStatus2,
        activityTimeline: buckets.map((b) => ({
          date: b.date,
          label: b.label,
          inquiries: b.inquiries,
          replies: b.replies
        })),
        aiUsage: {
          analysesCompleted: aiAnalysesCompleted2,
          repliesGenerated: aiRepliesGenerated2,
          templatesCount: userTemplates.length,
          aiAssistedReplyRate: aiAssistedReplyRate2,
          remainingCredits: remainingCredits2,
          totalCredits: totalCredits2,
          usedCredits: usedCredits2,
          usagePercentage: usagePercentage2
        },
        capabilityBreakdown: capabilityBreakdown2,
        pipelineValue: {
          totalMin: totalMin2,
          totalMax: totalMax2,
          currency: "USD"
        },
        aiCreditUsage: {
          remainingCredits: remainingCredits2,
          totalCredits: totalCredits2,
          usedCredits: usedCredits2,
          usagePercentage: usagePercentage2
        },
        sourcePerformance: sourcePerformance2,
        channelDistribution: channelDistribution2
      };
      res.json({ success: true, data: analyticsData2 });
      return;
    }
    const userObjectId = new import_mongoose6.default.Types.ObjectId(userId);
    const [userDoc, templatesCount, rawInquiries] = await Promise.all([
      User.findById(userId),
      Template.countDocuments({ userId: userObjectId }),
      Inquiry.find({
        userId: userObjectId,
        createdAt: { $gte: cutoffDate, $lte: maxDate }
      }).lean()
    ]);
    const totalInquiries = rawInquiries.length;
    const inquiriesByStatus = {
      new: 0,
      analyzed: 0,
      replied: 0,
      converted: 0,
      declined: 0,
      archived: 0
    };
    const capabilityBreakdown = {
      supported: 0,
      partially_supported: 0,
      not_supported: 0,
      unassigned: 0
    };
    let totalMin = 0;
    let totalMax = 0;
    let aiAnalysesCompleted = 0;
    let aiRepliesGenerated = 0;
    let aiAssistedRepliesCount = 0;
    const channelStatsMap = {};
    const responseTimesInMinutes = [];
    for (const inq of rawInquiries) {
      const inqCreatedTime = new Date(inq.createdAt).getTime();
      for (const bucket of buckets) {
        if (inqCreatedTime >= bucket.startTime && inqCreatedTime < bucket.endTime) {
          bucket.inquiries++;
          break;
        }
      }
      const st = inq.status || "new";
      if (inquiriesByStatus[st] !== void 0) {
        inquiriesByStatus[st]++;
      } else {
        inquiriesByStatus.new++;
      }
      const isReplied = inq.status === "replied" || inq.status === "converted" || Boolean(inq.sentReply && inq.sentReply.trim().length > 0) || Boolean(inq.conversationHistory?.some((m) => m.sender === "freelancer"));
      const hasAnalysis = Boolean(inq.analysisResult && Object.keys(inq.analysisResult).length > 0);
      if (hasAnalysis || inq.status !== "new") {
        aiAnalysesCompleted++;
      }
      if (inq.draft || inq.sentReply || inq.analysisResult?.suggestedReplies && inq.analysisResult.suggestedReplies.length > 0) {
        aiRepliesGenerated++;
      }
      if (isReplied && hasAnalysis) {
        aiAssistedRepliesCount++;
      }
      if (isReplied) {
        let firstReplyTime = null;
        if (Array.isArray(inq.conversationHistory) && inq.conversationHistory.length > 0) {
          const firstFreelancerMsg = inq.conversationHistory.find(
            (m) => m.sender === "freelancer" && m.createdAt
          );
          if (firstFreelancerMsg && firstFreelancerMsg.createdAt) {
            firstReplyTime = new Date(firstFreelancerMsg.createdAt).getTime();
          }
        }
        if (!firstReplyTime && inq.updatedAt && (inq.status === "replied" || inq.sentReply)) {
          firstReplyTime = new Date(inq.updatedAt).getTime();
        }
        if (firstReplyTime && firstReplyTime >= inqCreatedTime) {
          const diffMin = Math.max(1, Math.round((firstReplyTime - inqCreatedTime) / (60 * 1e3)));
          responseTimesInMinutes.push(diffMin);
          for (const bucket of buckets) {
            if (firstReplyTime >= bucket.startTime && firstReplyTime < bucket.endTime) {
              bucket.replies++;
              break;
            }
          }
        }
      }
      if (inq.analysisResult?.capability) {
        const cap = inq.analysisResult.capability;
        if (capabilityBreakdown[cap] !== void 0) {
          capabilityBreakdown[cap]++;
        } else {
          capabilityBreakdown.unassigned++;
        }
      } else {
        capabilityBreakdown.unassigned++;
      }
      if (inq.analysisResult?.pricingEstimate) {
        totalMin += Number(inq.analysisResult.pricingEstimate.minPrice || 0);
        totalMax += Number(inq.analysisResult.pricingEstimate.maxPrice || 0);
      }
      const channel = (inq.sourceChannel || "Direct/Other").trim();
      if (!channelStatsMap[channel]) {
        channelStatsMap[channel] = { inquiries: 0, replied: 0, converted: 0 };
      }
      channelStatsMap[channel].inquiries++;
      if (isReplied) channelStatsMap[channel].replied++;
      if (inq.status === "converted") channelStatsMap[channel].converted++;
    }
    const repliedCount = inquiriesByStatus.replied + inquiriesByStatus.converted;
    const pendingCount = inquiriesByStatus.new + inquiriesByStatus.analyzed;
    const responseRate = totalInquiries > 0 ? Number((repliedCount / totalInquiries * 100).toFixed(1)) : 0;
    const conversionRate = totalInquiries > 0 ? Number((inquiriesByStatus.converted / totalInquiries * 100).toFixed(1)) : 0;
    const hasReliableResponseTime = responseTimesInMinutes.length > 0;
    const averageMinutes = hasReliableResponseTime ? Math.round(responseTimesInMinutes.reduce((a, b) => a + b, 0) / responseTimesInMinutes.length) : null;
    const fastestMinutes = hasReliableResponseTime ? Math.min(...responseTimesInMinutes) : null;
    const slowestMinutes = hasReliableResponseTime ? Math.max(...responseTimesInMinutes) : null;
    const responseTimeDistribution = {
      under1h: responseTimesInMinutes.filter((m) => m < 60).length,
      between1hAnd6h: responseTimesInMinutes.filter((m) => m >= 60 && m < 360).length,
      between6hAnd24h: responseTimesInMinutes.filter((m) => m >= 360 && m < 1440).length,
      over24h: responseTimesInMinutes.filter((m) => m >= 1440).length
    };
    const remainingCredits = userDoc?.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT;
    const totalCredits = PRO_PLAN_AI_CREDITS_LIMIT;
    const usedCredits = Math.max(0, totalCredits - remainingCredits);
    const usagePercentage = Number((usedCredits / totalCredits * 100).toFixed(1));
    const sourcePerformance = Object.entries(channelStatsMap).map(([source, stats]) => ({
      source,
      inquiries: stats.inquiries,
      replied: stats.replied,
      converted: stats.converted,
      responseRate: stats.inquiries > 0 ? Number((stats.replied / stats.inquiries * 100).toFixed(1)) : 0,
      percentage: totalInquiries > 0 ? Number((stats.inquiries / totalInquiries * 100).toFixed(1)) : 0
    })).sort((a, b) => b.inquiries - a.inquiries);
    const channelDistribution = sourcePerformance.map((s) => ({
      channel: s.source,
      count: s.inquiries,
      percentage: s.percentage
    }));
    const aiAssistedReplyRate = repliedCount > 0 ? Number((aiAssistedRepliesCount / repliedCount * 100).toFixed(1)) : 0;
    const analyticsData = {
      period,
      startDate: cutoffDate.toISOString(),
      endDate: maxDate.toISOString(),
      totalInquiries,
      repliedCount,
      pendingCount,
      responseRate,
      conversionRate,
      responseTime: {
        averageMinutes,
        fastestMinutes,
        slowestMinutes,
        hasReliableData: hasReliableResponseTime,
        distribution: responseTimeDistribution
      },
      inquiriesByStatus,
      activityTimeline: buckets.map((b) => ({
        date: b.date,
        label: b.label,
        inquiries: b.inquiries,
        replies: b.replies
      })),
      aiUsage: {
        analysesCompleted: aiAnalysesCompleted,
        repliesGenerated: aiRepliesGenerated,
        templatesCount,
        aiAssistedReplyRate,
        remainingCredits,
        totalCredits,
        usedCredits,
        usagePercentage
      },
      capabilityBreakdown,
      pipelineValue: {
        totalMin,
        totalMax,
        currency: "USD"
      },
      aiCreditUsage: {
        remainingCredits,
        totalCredits,
        usedCredits,
        usagePercentage
      },
      sourcePerformance,
      channelDistribution
    };
    res.json({ success: true, data: analyticsData });
  } catch (error) {
    next(error);
  }
}

// src/server/routes/analyticsRoutes.ts
var router3 = (0, import_express3.Router)();
router3.use(authMiddleware);
router3.get("/", getAnalytics);
var analyticsRoutes_default = router3;

// src/server/routes/usageRoutes.ts
var import_express4 = require("express");

// src/server/controllers/usageController.ts
init_User();
init_planConfig();
async function getUsage(req, res, next) {
  try {
    const userId = req.userId;
    if (isUsingMemoryDB()) {
      const userObj = memoryStore.users.find((u) => u.id === userId || u._id === userId);
      const remainingCredits2 = userObj?.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT;
      const totalCredits2 = PRO_PLAN_AI_CREDITS_LIMIT;
      const usedCredits2 = Math.max(0, totalCredits2 - remainingCredits2);
      const usagePercentage2 = Number((usedCredits2 / totalCredits2 * 100).toFixed(1));
      const usageData2 = {
        aiCreditsRemaining: remainingCredits2,
        totalCredits: totalCredits2,
        usedCredits: usedCredits2,
        usagePercentage: usagePercentage2
      };
      res.json({ success: true, data: usageData2 });
      return;
    }
    const userDoc = await User.findById(userId);
    const remainingCredits = userDoc?.aiCreditsRemaining ?? PRO_PLAN_AI_CREDITS_LIMIT;
    const totalCredits = PRO_PLAN_AI_CREDITS_LIMIT;
    const usedCredits = Math.max(0, totalCredits - remainingCredits);
    const usagePercentage = Number((usedCredits / totalCredits * 100).toFixed(1));
    const usageData = {
      aiCreditsRemaining: remainingCredits,
      totalCredits,
      usedCredits,
      usagePercentage
    };
    res.json({ success: true, data: usageData });
  } catch (error) {
    next(error);
  }
}

// src/server/routes/usageRoutes.ts
var router4 = (0, import_express4.Router)();
router4.use(authMiddleware);
router4.get("/", getUsage);
var usageRoutes_default = router4;

// src/server/routes/templateRoutes.ts
var import_express5 = require("express");

// src/server/controllers/templateController.ts
async function getTemplates(req, res, next) {
  try {
    const userId = req.userId;
    if (isUsingMemoryDB()) {
      const userTemplates = (memoryStore.templates || []).filter((t) => t.userId === userId).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      res.json({ success: true, data: userTemplates });
      return;
    }
    const templates = await Template.find({ userId }).sort({ updatedAt: -1 });
    res.json({ success: true, data: templates });
  } catch (error) {
    next(error);
  }
}
async function createTemplate(req, res, next) {
  try {
    const userId = req.userId;
    const { title, description, content, category } = req.body;
    const trimmedTitle = (title || "").trim();
    const templateContent = typeof content === "string" ? content : "";
    const trimmedCategory = (category || "Custom").trim();
    const trimmedDescription = (description || "").trim();
    if (isUsingMemoryDB()) {
      const templateId = "tpl_" + Date.now() + Math.random().toString(36).substr(2, 4);
      const newTemplate = {
        id: templateId,
        _id: templateId,
        userId,
        title: trimmedTitle,
        description: trimmedDescription,
        content: templateContent,
        category: trimmedCategory,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      if (!memoryStore.templates) {
        memoryStore.templates = [];
      }
      memoryStore.templates.push(newTemplate);
      res.status(201).json({
        success: true,
        message: "Template created successfully",
        data: newTemplate
      });
      return;
    }
    const template = await Template.create({
      userId,
      title: trimmedTitle,
      description: trimmedDescription,
      content: templateContent,
      category: trimmedCategory
    });
    res.status(201).json({
      success: true,
      message: "Template created successfully",
      data: template
    });
  } catch (error) {
    next(error);
  }
}
async function getTemplateById(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (isUsingMemoryDB()) {
      const template2 = (memoryStore.templates || []).find(
        (t) => (t.id === id || t._id === id) && t.userId === userId
      );
      if (!template2) {
        res.status(404).json({ success: false, error: "Template not found" });
        return;
      }
      res.json({ success: true, data: template2 });
      return;
    }
    const template = await Template.findOne({ _id: id, userId });
    if (!template) {
      res.status(404).json({ success: false, error: "Template not found" });
      return;
    }
    res.json({ success: true, data: template });
  } catch (error) {
    next(error);
  }
}
async function updateTemplate(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { title, description, content, category } = req.body;
    if (isUsingMemoryDB()) {
      const index = (memoryStore.templates || []).findIndex(
        (t) => (t.id === id || t._id === id) && t.userId === userId
      );
      if (index === -1) {
        res.status(404).json({ success: false, error: "Template not found" });
        return;
      }
      const existing = memoryStore.templates[index];
      if (title !== void 0) existing.title = title.trim();
      if (description !== void 0) existing.description = description.trim();
      if (content !== void 0) {
        existing.content = typeof content === "string" ? content : "";
      }
      if (category !== void 0) existing.category = category.trim();
      existing.updatedAt = /* @__PURE__ */ new Date();
      memoryStore.templates[index] = existing;
      res.json({
        success: true,
        message: "Template updated successfully",
        data: existing
      });
      return;
    }
    const template = await Template.findOne({ _id: id, userId });
    if (!template) {
      res.status(404).json({ success: false, error: "Template not found" });
      return;
    }
    if (title !== void 0) template.title = title.trim();
    if (description !== void 0) template.description = description.trim();
    if (content !== void 0)
      template.content = typeof content === "string" ? content : "";
    if (category !== void 0) template.category = category.trim();
    await template.save();
    res.json({
      success: true,
      message: "Template updated successfully",
      data: template
    });
  } catch (error) {
    next(error);
  }
}
async function deleteTemplate(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (isUsingMemoryDB()) {
      const index = (memoryStore.templates || []).findIndex(
        (t) => (t.id === id || t._id === id) && t.userId === userId
      );
      if (index === -1) {
        res.status(404).json({ success: false, error: "Template not found" });
        return;
      }
      memoryStore.templates.splice(index, 1);
      res.json({ success: true, message: "Template deleted successfully" });
      return;
    }
    const deleted = await Template.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      res.status(404).json({ success: false, error: "Template not found" });
      return;
    }
    res.json({ success: true, message: "Template deleted successfully" });
  } catch (error) {
    next(error);
  }
}

// src/server/routes/templateRoutes.ts
var router5 = (0, import_express5.Router)();
router5.get("/", authMiddleware, getTemplates);
router5.post("/", authMiddleware, validateRequest(createTemplateSchema), createTemplate);
router5.get("/:id", authMiddleware, getTemplateById);
router5.put("/:id", authMiddleware, validateRequest(updateTemplateSchema), updateTemplate);
router5.delete("/:id", authMiddleware, deleteTemplate);
var templateRoutes_default = router5;

// src/server/routes/notificationRoutes.ts
var import_express6 = require("express");

// src/server/models/Notification.ts
var import_mongoose7 = __toESM(require("mongoose"), 1);
var NotificationSchema = new import_mongoose7.Schema(
  {
    userId: {
      type: import_mongoose7.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    type: {
      type: String,
      enum: ["new_inquiry", "client_replied", "ai_analysis_completed", "requires_reply", "followup_due"],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    read: {
      type: Boolean,
      default: false,
      index: true
    },
    inquiryId: {
      type: String,
      trim: true,
      index: true
    },
    conversationId: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, read: 1 });
var Notification = import_mongoose7.default.model("Notification", NotificationSchema);

// src/server/controllers/notificationController.ts
async function getNotifications(req, res, next) {
  try {
    const userId = req.userId;
    if (isUsingMemoryDB()) {
      const userNotifs = memoryStore.notifications.filter((n) => n.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 50);
      res.json({
        success: true,
        data: userNotifs
      });
      return;
    }
    const notifs = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(50);
    res.json({
      success: true,
      data: notifs
    });
  } catch (error) {
    next(error);
  }
}
async function getUnreadCount(req, res, next) {
  try {
    const userId = req.userId;
    if (isUsingMemoryDB()) {
      const count2 = memoryStore.notifications.filter(
        (n) => n.userId === userId && !n.read
      ).length;
      res.json({
        success: true,
        count: count2,
        data: { count: count2 }
      });
      return;
    }
    const count = await Notification.countDocuments({ userId, read: false });
    res.json({
      success: true,
      count,
      data: { count }
    });
  } catch (error) {
    next(error);
  }
}
async function markAsRead(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (isUsingMemoryDB()) {
      const notif = memoryStore.notifications.find(
        (n) => (n.id === id || n._id === id) && n.userId === userId
      );
      if (!notif) {
        res.status(404).json({ success: false, error: "Notification not found" });
        return;
      }
      notif.read = true;
      notif.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      res.json({
        success: true,
        message: "Notification marked as read",
        data: notif
      });
      return;
    }
    const updated = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { $set: { read: true } },
      { new: true }
    );
    if (!updated) {
      res.status(404).json({ success: false, error: "Notification not found" });
      return;
    }
    res.json({
      success: true,
      message: "Notification marked as read",
      data: updated
    });
  } catch (error) {
    next(error);
  }
}
async function markAllAsRead(req, res, next) {
  try {
    const userId = req.userId;
    if (isUsingMemoryDB()) {
      let count = 0;
      memoryStore.notifications.forEach((n) => {
        if (n.userId === userId && !n.read) {
          n.read = true;
          n.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
          count++;
        }
      });
      res.json({
        success: true,
        message: "All notifications marked as read",
        count
      });
      return;
    }
    const result = await Notification.updateMany(
      { userId, read: false },
      { $set: { read: true } }
    );
    res.json({
      success: true,
      message: "All notifications marked as read",
      count: result.modifiedCount
    });
  } catch (error) {
    next(error);
  }
}
async function deleteNotification(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (isUsingMemoryDB()) {
      const idx = memoryStore.notifications.findIndex(
        (n) => (n.id === id || n._id === id) && n.userId === userId
      );
      if (idx === -1) {
        res.status(404).json({ success: false, error: "Notification not found" });
        return;
      }
      memoryStore.notifications.splice(idx, 1);
      res.json({
        success: true,
        message: "Notification deleted successfully"
      });
      return;
    }
    const result = await Notification.deleteOne({ _id: id, userId });
    if (result.deletedCount === 0) {
      res.status(404).json({ success: false, error: "Notification not found" });
      return;
    }
    res.json({
      success: true,
      message: "Notification deleted successfully"
    });
  } catch (error) {
    next(error);
  }
}

// src/server/routes/notificationRoutes.ts
var router6 = (0, import_express6.Router)();
router6.use(authMiddleware);
router6.get("/", getNotifications);
router6.get("/unread-count", getUnreadCount);
router6.patch("/:id/read", markAsRead);
router6.put("/:id/read", markAsRead);
router6.post("/mark-all-read", markAllAsRead);
router6.put("/mark-all-read", markAllAsRead);
router6.patch("/mark-all-read", markAllAsRead);
router6.delete("/:id", deleteNotification);
var notificationRoutes_default = router6;

// src/server/routes/followUpRoutes.ts
var import_express7 = require("express");

// src/server/models/FollowUp.ts
var import_mongoose8 = __toESM(require("mongoose"), 1);
var FollowUpSchema = new import_mongoose8.Schema(
  {
    userId: {
      type: import_mongoose8.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    inquiryId: {
      type: import_mongoose8.Schema.Types.ObjectId,
      ref: "Inquiry",
      required: true,
      index: true
    },
    clientName: {
      type: String,
      required: true,
      trim: true
    },
    clientEmail: {
      type: String,
      trim: true,
      lowercase: true
    },
    subject: {
      type: String,
      trim: true,
      default: "Project Follow-up"
    },
    sourceChannel: {
      type: String,
      default: "Direct"
    },
    status: {
      type: String,
      enum: ["due", "scheduled", "completed", "dismissed", "snoozed"],
      default: "due",
      index: true
    },
    lastUserReplyAt: {
      type: Date,
      required: true
    },
    lastUserReplyText: {
      type: String,
      default: ""
    },
    lastClientMessageText: {
      type: String,
      default: ""
    },
    lastClientMessageAt: {
      type: Date
    },
    dueAt: {
      type: Date,
      required: true
    },
    scheduledFor: {
      type: Date
    },
    snoozedUntil: {
      type: Date
    },
    completedAt: {
      type: Date
    },
    dismissedAt: {
      type: Date
    },
    generatedMessage: {
      type: String,
      default: ""
    },
    sentMessage: {
      type: String,
      default: ""
    },
    tone: {
      type: String,
      enum: ["friendly", "formal", "concise", "detailed"],
      default: "friendly"
    },
    notes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);
FollowUpSchema.index({ userId: 1, status: 1 });
FollowUpSchema.index({ userId: 1, inquiryId: 1, lastUserReplyAt: 1 });
FollowUpSchema.index({ userId: 1, dueAt: 1 });
var FollowUp = import_mongoose8.default.model("FollowUp", FollowUpSchema);

// src/server/controllers/followUpController.ts
init_User();

// src/server/ai/geminiService.ts
var import_genai = require("@google/genai");
var import_zod4 = require("zod");
var GeminiConfigError = class extends Error {
  constructor(message = "Gemini API key is not configured.") {
    super(message);
    this.name = "GeminiConfigError";
  }
};
var GeminiQuotaExhaustedError = class extends Error {
  constructor(message = "AI analysis cannot currently continue because the configured Gemini API quota has been exhausted. Please try again later or check your Gemini API plan.") {
    super(message);
    this.status = 429;
    this.code = "GEMINI_QUOTA_EXHAUSTED";
    this.name = "GeminiQuotaExhaustedError";
  }
};
var GeminiModelUnavailableError = class extends Error {
  constructor(message = "The configured Gemini model is currently unavailable.") {
    super(message);
    this.status = 503;
    this.code = "GEMINI_MODEL_UNAVAILABLE";
    this.name = "GeminiModelUnavailableError";
  }
};
function getGeminiClient() {
  if (!ENV.GEMINI_API_KEY) {
    throw new GeminiConfigError(
      "GEMINI_API_KEY environment variable is required."
    );
  }
  return new import_genai.GoogleGenAI({
    apiKey: ENV.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
var ExtractionZodSchema = import_zod4.z.object({
  clientWants: import_zod4.z.array(import_zod4.z.string()),
  extractedSkillsRequired: import_zod4.z.array(import_zod4.z.string()),
  scopeComplexity: import_zod4.z.enum(["low", "medium", "high"]).catch("medium"),
  detectedItems: import_zod4.z.array(
    import_zod4.z.object({
      name: import_zod4.z.string(),
      qty: import_zod4.z.number().catch(1)
    })
  ),
  informationToClarify: import_zod4.z.array(import_zod4.z.string()),
  extractedMessageText: import_zod4.z.string().catch("")
});
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function isQuotaExhaustedError(err) {
  if (!err) return false;
  if (err instanceof GeminiQuotaExhaustedError || err.name === "GeminiQuotaExhaustedError")
    return true;
  const code = Number(
    err.code || err.status || err.statusCode || err.error?.code
  );
  const statusStr = String(err.status || err.error?.status || "").toUpperCase();
  const message = String(err.message || err.error?.message || "").toLowerCase();
  let errorObjStr = "";
  try {
    errorObjStr = JSON.stringify(err).toLowerCase();
  } catch {
    errorObjStr = "";
  }
  const isResourceExhausted = statusStr === "RESOURCE_EXHAUSTED" || errorObjStr.includes("resource_exhausted") || message.includes("resource_exhausted");
  const quotaKeywords = [
    "generaterequestsperdayperproject",
    "generaterequestsperminuteperproject",
    "quota exceeded",
    "quota_exceeded",
    "quotaexceeded",
    "freetier",
    "free-tier",
    "free_tier",
    "exceeded your current quota",
    "insufficient quota",
    "quotafailure",
    "check quota",
    "billing not enabled",
    "rate_limit_exceeded",
    "limit: 20"
  ];
  const hasQuotaKeyword = quotaKeywords.some(
    (kw) => message.includes(kw) || errorObjStr.includes(kw)
  );
  if (isResourceExhausted || code === 429 && hasQuotaKeyword || hasQuotaKeyword) {
    return true;
  }
  if (code === 429 && (message.includes("quota") || message.includes("limit") || message.includes("exhausted"))) {
    return true;
  }
  return false;
}
function isModelNotFoundError(err) {
  if (!err) return false;
  if (err instanceof GeminiModelUnavailableError || err.name === "GeminiModelUnavailableError")
    return true;
  const code = Number(
    err.code || err.status || err.statusCode || err.error?.code
  );
  const statusStr = String(err.status || err.error?.status || "").toUpperCase();
  const message = String(err.message || err.error?.message || "").toLowerCase();
  return code === 404 || statusStr === "NOT_FOUND" || message.includes("not found") || message.includes("is no longer available") || message.includes("not_found") || message.includes("models/") && message.includes("not available");
}
function isTransientAvailabilityError(err) {
  if (!err) return false;
  if (isQuotaExhaustedError(err)) {
    return false;
  }
  if (isModelNotFoundError(err)) {
    return false;
  }
  const code = Number(
    err.code || err.status || err.statusCode || err.error?.code
  );
  const statusStr = String(err.status || err.error?.status || "").toUpperCase();
  const message = String(err.message || err.error?.message || "").toLowerCase();
  let errorObjStr = "";
  try {
    errorObjStr = JSON.stringify(err).toLowerCase();
  } catch {
    errorObjStr = "";
  }
  if (code === 503 || code === 502 || code === 504 || code === 500) {
    return true;
  }
  if (statusStr === "UNAVAILABLE" || statusStr === "DEADLINE_EXCEEDED" || statusStr === "INTERNAL") {
    return true;
  }
  const transientKeywords = [
    "503",
    "502",
    "504",
    "unavailable",
    "high demand",
    "spikes in demand",
    "temporarily unavailable",
    "try again later",
    "overloaded",
    "econnreset",
    "etimedout",
    "fetch failed",
    "socket hang up",
    "network error",
    "eai_again"
  ];
  return transientKeywords.some(
    (kw) => message.includes(kw) || errorObjStr.includes(kw)
  );
}
function getModelCandidates() {
  const disallowed = /* @__PURE__ */ new Set([
    "gemini-2.0-flash",
    "gemini-2.0-flash-exp",
    "gemini-1.5-flash",
    "gemini-1.5-pro"
  ]);
  const primaryModel = (ENV.GEMINI_MODEL || "gemini-2.5-flash").trim();
  const fallbackModel = (ENV.GEMINI_FALLBACK_MODEL || "gemini-2.5-flash-lite").trim();
  const candidates = [];
  if (primaryModel && !disallowed.has(primaryModel)) {
    candidates.push(primaryModel);
  } else {
    candidates.push("gemini-2.5-flash");
  }
  if (fallbackModel && !disallowed.has(fallbackModel) && !candidates.includes(fallbackModel)) {
    candidates.push(fallbackModel);
  }
  const standardFallbacks = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-3.5-flash-lite"
  ];
  for (const m of standardFallbacks) {
    if (!candidates.includes(m)) {
      candidates.push(m);
    }
  }
  return candidates;
}
async function callGeminiWithRetryAndFallback(ai, requestConfig, maxRetriesPerModel = 2) {
  const modelsToTry = getModelCandidates();
  let lastError = null;
  for (let mIdx = 0; mIdx < modelsToTry.length; mIdx++) {
    const currentModel = modelsToTry[mIdx];
    for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: currentModel,
          contents: requestConfig.contents,
          config: requestConfig.config
        });
        return response;
      } catch (err) {
        lastError = err;
        if (isQuotaExhaustedError(err)) {
          console.warn(
            "[GEMINI QUOTA] Provider quota exhausted. Skipping retry and fallback."
          );
          throw new GeminiQuotaExhaustedError(
            "AI analysis cannot currently continue because the configured Gemini API quota has been exhausted. Please try again later or check your Gemini API plan."
          );
        }
        if (isModelNotFoundError(err)) {
          console.error(
            `[GEMINI MODEL ERROR] Configured model is unavailable (${currentModel}):`,
            err?.message || err
          );
          const hasFallback = mIdx < modelsToTry.length - 1;
          if (hasFallback) {
            console.warn(
              `[GEMINI FALLBACK] Switching to fallback model ${modelsToTry[mIdx + 1]}...`
            );
            break;
          } else {
            throw new GeminiModelUnavailableError(
              `Configured model ${currentModel} is unavailable.`
            );
          }
        }
        if (isTransientAvailabilityError(err)) {
          const isLastAttempt = attempt === maxRetriesPerModel;
          const isLastModel = mIdx === modelsToTry.length - 1;
          if (!isLastAttempt) {
            const backoffMs = attempt * 1e3;
            console.warn(
              `[GEMINI RETRY] Temporary model availability error on ${currentModel} (attempt ${attempt}/${maxRetriesPerModel}). Retrying in ${backoffMs}ms...`
            );
            await delay(backoffMs);
          } else if (!isLastModel) {
            console.warn(
              `[GEMINI FALLBACK] Model ${currentModel} unavailable after ${maxRetriesPerModel} attempts. Switching to fallback model ${modelsToTry[mIdx + 1]}...`
            );
          } else {
            console.error(
              `[GEMINI EXHAUSTED] All candidate models (${modelsToTry.join(", ")}) failed with temporary availability errors.`
            );
          }
          continue;
        }
        console.error(
          `[GEMINI ERROR] Non-transient error with model ${currentModel}:`,
          err?.message || err
        );
        throw err;
      }
    }
  }
  throw lastError;
}
async function generateFollowUpReply(params) {
  const ai = getGeminiClient();
  const {
    clientName,
    lastClientMessage = "",
    lastUserReply = "",
    tone = "friendly",
    profession = "",
    skills = [],
    templateContent = "",
    notes = ""
  } = params;
  const systemInstruction = `You are an AI Business Copilot assisting a professional with following up on an ongoing client conversation.
The user previously sent a reply or proposal, and the client has not yet responded.
YOUR OBJECTIVES:
1. Generate a polite, context-aware, concise, and non-aggressive follow-up message.
2. DO NOT guilt-trip or pressure the client (e.g. NEVER ask "Why haven't you replied?" or "Did you forget about me?").
3. Reassure the client that you are checking in to see if they had any questions, need further clarification, or wish to proceed.
4. Match the requested communication tone strictly (friendly, formal, concise, or detailed).
5. Incorporate user profile details or template content only if relevant and provided.
6. Return ONLY the plain message text with no surrounding markdown codeblocks or quotes.`;
  const userPrompt = `Client Name: ${clientName || "Client"}
Requested Tone: ${tone.toUpperCase()}
` + (profession ? `User Profession: ${profession}
` : "") + (skills.length > 0 ? `User Key Skills: ${skills.join(", ")}
` : "") + (templateContent ? `Preferred Follow-up Template / Style Reference:
${templateContent}
` : "") + (notes ? `Additional Context/Notes: ${notes}
` : "") + (lastClientMessage ? `Previous Client Message:
<client_message>
${lastClientMessage}
</client_message>

` : "") + (lastUserReply ? `Previous User Reply Sent:
<user_reply>
${lastUserReply}
</user_reply>

` : "") + `Please craft a well-tailored follow-up message for ${clientName || "the client"}.`;
  const response = await callGeminiWithRetryAndFallback(ai, {
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.3
    }
  });
  return (response.text || "").trim();
}

// src/server/utils/notificationHelper.ts
async function createNotificationHelper(params) {
  const { userId, type, title, message, inquiryId, conversationId } = params;
  if (!userId) return null;
  try {
    if (isUsingMemoryDB()) {
      const oneMinuteAgo2 = Date.now() - 60 * 1e3;
      const isDuplicate = memoryStore.notifications.some((n) => {
        if (n.userId !== userId || n.type !== type) return false;
        if (inquiryId && n.inquiryId !== inquiryId) return false;
        const createdAtTime = new Date(n.createdAt).getTime();
        return createdAtTime > oneMinuteAgo2 && !n.read;
      });
      if (isDuplicate) {
        return null;
      }
      const notifId = "notif_" + Date.now() + Math.random().toString(36).substring(2, 6);
      const newNotif = {
        id: notifId,
        _id: notifId,
        userId,
        type,
        title,
        message,
        read: false,
        inquiryId: inquiryId || void 0,
        conversationId: conversationId || void 0,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      memoryStore.notifications.unshift(newNotif);
      return newNotif;
    }
    const oneMinuteAgo = new Date(Date.now() - 60 * 1e3);
    const existing = await Notification.findOne({
      userId,
      type,
      ...inquiryId ? { inquiryId } : {},
      read: false,
      createdAt: { $gte: oneMinuteAgo }
    });
    if (existing) {
      return existing;
    }
    const doc = await Notification.create({
      userId,
      type,
      title,
      message,
      read: false,
      inquiryId,
      conversationId
    });
    return doc;
  } catch (error) {
    console.error("[NOTIFICATION] Failed to create notification:", error);
    return null;
  }
}

// src/server/controllers/inquiryController.ts
var import_mongoose10 = __toESM(require("mongoose"), 1);

// src/server/models/Client.ts
var import_mongoose9 = __toESM(require("mongoose"), 1);
var ClientSchema = new import_mongoose9.Schema(
  {
    userId: {
      type: import_mongoose9.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    company: {
      type: String,
      trim: true
    },
    notes: {
      type: String
    }
  },
  {
    timestamps: true
  }
);
ClientSchema.index({ userId: 1, email: 1 });
ClientSchema.index({ userId: 1, name: 1 });
var Client = import_mongoose9.default.model("Client", ClientSchema);

// src/server/controllers/inquiryController.ts
init_User();
init_planConfig();
function getConversationTimeline(inquiry) {
  if (inquiry.conversationHistory && Array.isArray(inquiry.conversationHistory) && inquiry.conversationHistory.length > 0) {
    return inquiry.conversationHistory;
  }
  const history = [];
  const createdAt = inquiry.createdAt ? new Date(inquiry.createdAt).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
  if (inquiry.clientAttachments && Array.isArray(inquiry.clientAttachments) && inquiry.clientAttachments.length > 0) {
    inquiry.clientAttachments.forEach((att, idx) => {
      history.push({
        id: att.id || `att_${idx}`,
        sender: "client",
        type: "screenshot",
        screenshotData: att.data,
        screenshotMimeType: att.mimeType,
        fileName: att.name || `Fiverr_Conversation_Screenshot_${idx + 1}.png`,
        text: idx === 0 ? inquiry.extractedMessageText || (inquiry.rawMessage?.startsWith("[Fiverr Screenshot") ? "" : inquiry.rawMessage) : void 0,
        createdAt: att.createdAt || createdAt
      });
    });
  } else if (inquiry.screenshotData) {
    history.push({
      id: "att_initial",
      sender: "client",
      type: "screenshot",
      screenshotData: inquiry.screenshotData,
      screenshotMimeType: inquiry.screenshotMimeType || "image/png",
      fileName: "Fiverr_Conversation_Screenshot.png",
      text: inquiry.extractedMessageText || (inquiry.rawMessage?.startsWith("[Fiverr Screenshot") ? "" : inquiry.rawMessage),
      createdAt
    });
  } else if (inquiry.rawMessage) {
    history.push({
      id: "msg_initial_text",
      sender: "client",
      type: "text",
      text: inquiry.extractedMessageText || inquiry.rawMessage,
      createdAt
    });
  }
  if (inquiry.sentReply && typeof inquiry.sentReply === "string" && inquiry.sentReply.trim()) {
    history.push({
      id: "msg_initial_reply",
      sender: "freelancer",
      type: "text",
      text: inquiry.sentReply,
      createdAt: inquiry.updatedAt ? new Date(inquiry.updatedAt).toISOString() : createdAt
    });
  }
  return history;
}

// src/server/controllers/followUpController.ts
async function syncUserFollowUps(userId) {
  let thresholdDays = 3;
  if (isUsingMemoryDB()) {
    const prof = memoryStore.profiles.find((p) => String(p.userId) === String(userId));
    if (prof?.followUpThresholdDays && prof.followUpThresholdDays >= 1) {
      thresholdDays = prof.followUpThresholdDays;
    }
  } else {
    try {
      const prof = await UserProfile.findOne({ userId });
      if (prof?.followUpThresholdDays && prof.followUpThresholdDays >= 1) {
        thresholdDays = prof.followUpThresholdDays;
      }
    } catch {
      thresholdDays = 3;
    }
  }
  const thresholdMs = thresholdDays * 24 * 60 * 60 * 1e3;
  const now = Date.now();
  if (isUsingMemoryDB()) {
    const userInquiries = memoryStore.inquiries.filter(
      (i) => String(i.userId) === String(userId)
    );
    for (const inq of userInquiries) {
      const inqId = inq.id || inq._id;
      const isActive = !["archived", "declined", "converted"].includes(inq.status);
      const timeline = getConversationTimeline(inq);
      const lastUserMsg = timeline.slice().reverse().find((m) => m.sender === "freelancer" && m.text && m.text.trim());
      const pendingFollowUps = memoryStore.followUps.filter(
        (f) => String(f.userId) === String(userId) && String(f.inquiryId) === String(inqId) && ["due", "scheduled", "snoozed"].includes(f.status)
      );
      if (!isActive || !lastUserMsg) {
        pendingFollowUps.forEach((f) => {
          f.status = "dismissed";
          f.dismissedAt = (/* @__PURE__ */ new Date()).toISOString();
          f.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
        });
        continue;
      }
      const lastUserReplyAtTime = new Date(lastUserMsg.createdAt || inq.updatedAt || inq.createdAt).getTime();
      const clientRepliedAfter = timeline.some(
        (m) => m.sender === "client" && new Date(m.createdAt).getTime() > lastUserReplyAtTime
      );
      if (clientRepliedAfter) {
        pendingFollowUps.forEach((f) => {
          f.status = "dismissed";
          f.dismissedAt = (/* @__PURE__ */ new Date()).toISOString();
          f.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
        });
        continue;
      }
      const lastClientMsg = timeline.slice().reverse().find((m) => m.sender === "client");
      const elapsed = now - lastUserReplyAtTime;
      const dueTime = lastUserReplyAtTime + thresholdMs;
      const isPastThreshold = elapsed >= thresholdMs;
      const existingFollowUp = memoryStore.followUps.find(
        (f) => String(f.userId) === String(userId) && String(f.inquiryId) === String(inqId) && new Date(f.lastUserReplyAt).getTime() === lastUserReplyAtTime
      );
      if (existingFollowUp) {
        if (existingFollowUp.status === "snoozed" && existingFollowUp.snoozedUntil) {
          if (now >= new Date(existingFollowUp.snoozedUntil).getTime()) {
            existingFollowUp.status = "due";
            existingFollowUp.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
          }
        }
      } else if (isPastThreshold) {
        const followUpId = "fu_" + Date.now() + Math.random().toString(36).substring(2, 7);
        const newRecord = {
          id: followUpId,
          _id: followUpId,
          userId,
          inquiryId: inqId,
          clientName: inq.clientName || "Client",
          clientEmail: inq.clientEmail || "",
          subject: inq.subject || "Project Follow-up",
          sourceChannel: inq.sourceChannel || "Direct",
          status: "due",
          lastUserReplyAt: new Date(lastUserReplyAtTime).toISOString(),
          lastUserReplyText: lastUserMsg.text || "",
          lastClientMessageText: lastClientMsg?.text || inq.rawMessage || "",
          lastClientMessageAt: lastClientMsg?.createdAt ? new Date(lastClientMsg.createdAt).toISOString() : void 0,
          dueAt: new Date(dueTime).toISOString(),
          tone: inq.selectedTone || "friendly",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        memoryStore.followUps.unshift(newRecord);
        await createNotificationHelper({
          userId,
          type: "followup_due",
          title: `Follow-up Due: ${inq.clientName}`,
          message: `${inq.clientName} hasn't replied in ${thresholdDays} days. A follow-up is due.`,
          inquiryId: String(inqId)
        });
      }
    }
    return thresholdDays;
  }
  try {
    const userInquiries = await Inquiry.find({ userId });
    for (const inq of userInquiries) {
      const inqId = (inq._id || inq.id).toString();
      const isActive = !["archived", "declined", "converted"].includes(inq.status);
      const timeline = getConversationTimeline(inq.toObject());
      const lastUserMsg = timeline.slice().reverse().find((m) => m.sender === "freelancer" && m.text && m.text.trim());
      if (!isActive || !lastUserMsg) {
        await FollowUp.updateMany(
          { userId, inquiryId: inqId, status: { $in: ["due", "scheduled", "snoozed"] } },
          { $set: { status: "dismissed", dismissedAt: /* @__PURE__ */ new Date() } }
        );
        continue;
      }
      const lastUserReplyAtTime = new Date(lastUserMsg.createdAt || inq.updatedAt || inq.createdAt).getTime();
      const clientRepliedAfter = timeline.some(
        (m) => m.sender === "client" && new Date(m.createdAt).getTime() > lastUserReplyAtTime
      );
      if (clientRepliedAfter) {
        await FollowUp.updateMany(
          { userId, inquiryId: inqId, status: { $in: ["due", "scheduled", "snoozed"] } },
          { $set: { status: "dismissed", dismissedAt: /* @__PURE__ */ new Date() } }
        );
        continue;
      }
      const lastClientMsg = timeline.slice().reverse().find((m) => m.sender === "client");
      const elapsed = now - lastUserReplyAtTime;
      const dueTime = lastUserReplyAtTime + thresholdMs;
      const isPastThreshold = elapsed >= thresholdMs;
      const existing = await FollowUp.findOne({
        userId,
        inquiryId: inqId,
        lastUserReplyAt: new Date(lastUserReplyAtTime)
      });
      if (existing) {
        if (existing.status === "snoozed" && existing.snoozedUntil) {
          if (now >= new Date(existing.snoozedUntil).getTime()) {
            existing.status = "due";
            await existing.save();
          }
        }
      } else if (isPastThreshold) {
        await FollowUp.create({
          userId,
          inquiryId: inq._id,
          clientName: inq.clientName || "Client",
          clientEmail: inq.clientEmail,
          subject: inq.subject || "Project Follow-up",
          sourceChannel: inq.sourceChannel || "Direct",
          status: "due",
          lastUserReplyAt: new Date(lastUserReplyAtTime),
          lastUserReplyText: lastUserMsg.text || "",
          lastClientMessageText: lastClientMsg?.text || inq.rawMessage || "",
          lastClientMessageAt: lastClientMsg?.createdAt ? new Date(lastClientMsg.createdAt) : void 0,
          dueAt: new Date(dueTime),
          tone: inq.selectedTone || "friendly"
        });
        await createNotificationHelper({
          userId,
          type: "followup_due",
          title: `Follow-up Due: ${inq.clientName}`,
          message: `${inq.clientName} hasn't replied in ${thresholdDays} days. A follow-up is due.`,
          inquiryId: inqId
        });
      }
    }
  } catch (err) {
    console.error("Error syncing follow-ups:", err);
  }
  return thresholdDays;
}
async function getFollowUps(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: "Unauthorized" });
      return;
    }
    const thresholdDays = await syncUserFollowUps(userId);
    const { status, search } = req.query;
    if (isUsingMemoryDB()) {
      let list = memoryStore.followUps.filter((f) => String(f.userId) === String(userId));
      const dueCount2 = list.filter((f) => f.status === "due").length;
      const scheduledCount2 = list.filter((f) => f.status === "scheduled").length;
      const completedCount2 = list.filter((f) => f.status === "completed").length;
      const noResponseCount2 = dueCount2 + scheduledCount2;
      const totalActiveFollowUps2 = list.filter((f) => ["due", "scheduled", "snoozed"].includes(f.status)).length;
      if (status && status !== "all") {
        list = list.filter((f) => f.status === status);
      }
      if (search && typeof search === "string" && search.trim()) {
        const q = search.toLowerCase();
        list = list.filter(
          (f) => f.clientName && f.clientName.toLowerCase().includes(q) || f.subject && f.subject.toLowerCase().includes(q) || f.lastUserReplyText && f.lastUserReplyText.toLowerCase().includes(q) || f.lastClientMessageText && f.lastClientMessageText.toLowerCase().includes(q) || f.sourceChannel && f.sourceChannel.toLowerCase().includes(q)
        );
      }
      list.sort((a, b) => new Date(b.dueAt || b.createdAt).getTime() - new Date(a.dueAt || a.createdAt).getTime());
      res.json({
        success: true,
        data: {
          followUps: list,
          summary: {
            dueCount: dueCount2,
            scheduledCount: scheduledCount2,
            completedCount: completedCount2,
            noResponseCount: noResponseCount2,
            totalActiveFollowUps: totalActiveFollowUps2
          },
          thresholdDays
        }
      });
      return;
    }
    const query = { userId };
    if (status && status !== "all") {
      query.status = status;
    }
    if (search && typeof search === "string" && search.trim()) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [
        { clientName: regex },
        { subject: regex },
        { lastUserReplyText: regex },
        { lastClientMessageText: regex },
        { sourceChannel: regex }
      ];
    }
    const allUserRecords = await FollowUp.find({ userId });
    const dueCount = allUserRecords.filter((f) => f.status === "due").length;
    const scheduledCount = allUserRecords.filter((f) => f.status === "scheduled").length;
    const completedCount = allUserRecords.filter((f) => f.status === "completed").length;
    const noResponseCount = dueCount + scheduledCount;
    const totalActiveFollowUps = allUserRecords.filter((f) => ["due", "scheduled", "snoozed"].includes(f.status)).length;
    const followUps = await FollowUp.find(query).sort({ dueAt: -1, createdAt: -1 });
    res.json({
      success: true,
      data: {
        followUps,
        summary: {
          dueCount,
          scheduledCount,
          completedCount,
          noResponseCount,
          totalActiveFollowUps
        },
        thresholdDays
      }
    });
  } catch (error) {
    next(error);
  }
}
async function generateFollowUp(req, res, next) {
  try {
    const userId = req.userId;
    if (!userId) {
      res.status(401).json({ success: false, error: "Unauthorized" });
      return;
    }
    const { followUpId, inquiryId, tone, templateId, notes } = req.body;
    const selectedTone = tone || "friendly";
    let inq = null;
    let followUpDoc = null;
    if (isUsingMemoryDB()) {
      if (followUpId) {
        followUpDoc = memoryStore.followUps.find(
          (f) => (f.id === followUpId || f._id === followUpId) && String(f.userId) === String(userId)
        );
      }
      const targetInquiryId = inquiryId || followUpDoc?.inquiryId;
      if (targetInquiryId) {
        inq = memoryStore.inquiries.find(
          (i) => (i.id === targetInquiryId || i._id === targetInquiryId) && String(i.userId) === String(userId)
        );
      }
    } else {
      if (followUpId) {
        followUpDoc = await FollowUp.findOne({ _id: followUpId, userId });
      }
      const targetInquiryId = inquiryId || followUpDoc?.inquiryId;
      if (targetInquiryId) {
        inq = await Inquiry.findOne({ _id: targetInquiryId, userId });
      }
    }
    if (!inq) {
      res.status(404).json({ success: false, error: "Associated conversation not found" });
      return;
    }
    let profile = null;
    if (isUsingMemoryDB()) {
      profile = memoryStore.profiles.find((p) => String(p.userId) === String(userId));
    } else {
      profile = await UserProfile.findOne({ userId });
    }
    let templateContent = "";
    if (templateId) {
      if (isUsingMemoryDB()) {
        const t = memoryStore.templates.find(
          (tmp) => (tmp.id === templateId || tmp._id === templateId) && String(tmp.userId) === String(userId)
        );
        if (t) templateContent = t.content;
      } else {
        const t = await Template.findOne({ _id: templateId, userId });
        if (t) templateContent = t.content;
      }
    }
    const timeline = getConversationTimeline(isUsingMemoryDB() ? inq : inq.toObject());
    const lastUserMsg = timeline.slice().reverse().find((m) => m.sender === "freelancer" && m.text && m.text.trim());
    const lastClientMsg = timeline.slice().reverse().find((m) => m.sender === "client");
    const clientName = inq.clientName || followUpDoc?.clientName || "Client";
    const lastClientMessage = lastClientMsg?.text || inq.rawMessage || followUpDoc?.lastClientMessageText || "";
    const lastUserReply = lastUserMsg?.text || inq.sentReply || followUpDoc?.lastUserReplyText || "";
    let aiCreditsRemaining = 100;
    if (isUsingMemoryDB()) {
      const u = memoryStore.users.find((user) => String(user.id || user._id) === String(userId));
      if (u) {
        if (u.aiCreditsRemaining !== void 0 && u.aiCreditsRemaining <= 0) {
          res.status(403).json({
            success: false,
            error: "You have exhausted your AI credits for this billing period."
          });
          return;
        }
        if (u.aiCreditsRemaining !== void 0) {
          u.aiCreditsRemaining = Math.max(0, u.aiCreditsRemaining - 1);
          aiCreditsRemaining = u.aiCreditsRemaining;
        }
      }
    } else {
      const u = await User.findById(userId);
      if (u) {
        if (u.aiCreditsRemaining !== void 0 && u.aiCreditsRemaining <= 0) {
          res.status(403).json({
            success: false,
            error: "You have exhausted your AI credits for this billing period."
          });
          return;
        }
        if (u.aiCreditsRemaining !== void 0) {
          u.aiCreditsRemaining = Math.max(0, u.aiCreditsRemaining - 1);
          await u.save();
          aiCreditsRemaining = u.aiCreditsRemaining;
        }
      }
    }
    let generatedText = "";
    try {
      generatedText = await generateFollowUpReply({
        clientName,
        lastClientMessage,
        lastUserReply,
        tone: selectedTone,
        profession: profile?.profession,
        skills: profile?.skills,
        templateContent,
        notes
      });
    } catch (aiErr) {
      if (aiErr instanceof GeminiConfigError) {
        generatedText = `Hi ${clientName},

I hope you're having a great week! Just following up on my previous message to see if you had a chance to review the details or if you have any questions I can help clarify.

Looking forward to hearing from you!`;
      } else if (aiErr instanceof GeminiQuotaExhaustedError || aiErr.name === "GeminiQuotaExhaustedError" || aiErr.code === "GEMINI_QUOTA_EXHAUSTED" || isQuotaExhaustedError(aiErr)) {
        if (isUsingMemoryDB()) {
          const u = memoryStore.users.find((user) => user.id === userId || user._id === userId);
          if (u && u.aiCreditsRemaining !== void 0) {
            u.aiCreditsRemaining += 1;
          }
        } else {
          await User.updateOne({ _id: userId }, { $inc: { aiCreditsRemaining: 1 } }).catch(() => {
          });
        }
        res.status(429).json({
          success: false,
          error: "GEMINI_QUOTA_EXHAUSTED",
          message: "AI follow-up generation cannot currently continue because the configured Gemini API quota has been exhausted. Please try again later or check your Gemini API plan."
        });
        return;
      } else {
        if (isUsingMemoryDB()) {
          const u = memoryStore.users.find((user) => user.id === userId || user._id === userId);
          if (u && u.aiCreditsRemaining !== void 0) {
            u.aiCreditsRemaining += 1;
          }
        } else {
          await User.updateOne({ _id: userId }, { $inc: { aiCreditsRemaining: 1 } }).catch(() => {
          });
        }
        throw aiErr;
      }
    }
    if (followUpDoc) {
      followUpDoc.generatedMessage = generatedText;
      followUpDoc.tone = selectedTone;
      if (isUsingMemoryDB()) {
        followUpDoc.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      } else {
        await followUpDoc.save();
      }
    }
    res.json({
      success: true,
      message: "Follow-up message generated successfully",
      aiCreditsRemaining,
      data: {
        generatedMessage: generatedText,
        tone: selectedTone,
        aiCreditsRemaining,
        followUp: followUpDoc
      }
    });
  } catch (error) {
    next(error);
  }
}
async function scheduleFollowUp(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { scheduledFor, notes } = req.body;
    if (!scheduledFor || isNaN(new Date(scheduledFor).getTime())) {
      res.status(400).json({ success: false, error: "A valid scheduled datetime is required." });
      return;
    }
    if (isUsingMemoryDB()) {
      const followUp2 = memoryStore.followUps.find(
        (f) => (f.id === id || f._id === id) && String(f.userId) === String(userId)
      );
      if (!followUp2) {
        res.status(404).json({ success: false, error: "Follow-up record not found" });
        return;
      }
      followUp2.status = "scheduled";
      followUp2.scheduledFor = new Date(scheduledFor).toISOString();
      if (notes !== void 0) followUp2.notes = notes;
      followUp2.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      res.json({ success: true, message: "Follow-up reminder scheduled", data: followUp2 });
      return;
    }
    const followUp = await FollowUp.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          status: "scheduled",
          scheduledFor: new Date(scheduledFor),
          ...notes !== void 0 ? { notes } : {}
        }
      },
      { new: true }
    );
    if (!followUp) {
      res.status(404).json({ success: false, error: "Follow-up record not found" });
      return;
    }
    res.json({ success: true, message: "Follow-up reminder scheduled successfully", data: followUp });
  } catch (error) {
    next(error);
  }
}
async function snoozeFollowUp(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { snoozedUntil, notes } = req.body;
    if (!snoozedUntil || isNaN(new Date(snoozedUntil).getTime())) {
      res.status(400).json({ success: false, error: "A valid snooze datetime is required." });
      return;
    }
    if (isUsingMemoryDB()) {
      const followUp2 = memoryStore.followUps.find(
        (f) => (f.id === id || f._id === id) && String(f.userId) === String(userId)
      );
      if (!followUp2) {
        res.status(404).json({ success: false, error: "Follow-up record not found" });
        return;
      }
      followUp2.status = "snoozed";
      followUp2.snoozedUntil = new Date(snoozedUntil).toISOString();
      if (notes !== void 0) followUp2.notes = notes;
      followUp2.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      res.json({ success: true, message: "Follow-up snoozed", data: followUp2 });
      return;
    }
    const followUp = await FollowUp.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          status: "snoozed",
          snoozedUntil: new Date(snoozedUntil),
          ...notes !== void 0 ? { notes } : {}
        }
      },
      { new: true }
    );
    if (!followUp) {
      res.status(404).json({ success: false, error: "Follow-up record not found" });
      return;
    }
    res.json({ success: true, message: "Follow-up snoozed successfully", data: followUp });
  } catch (error) {
    next(error);
  }
}
async function dismissFollowUp(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    if (isUsingMemoryDB()) {
      const followUp2 = memoryStore.followUps.find(
        (f) => (f.id === id || f._id === id) && String(f.userId) === String(userId)
      );
      if (!followUp2) {
        res.status(404).json({ success: false, error: "Follow-up record not found" });
        return;
      }
      followUp2.status = "dismissed";
      followUp2.dismissedAt = (/* @__PURE__ */ new Date()).toISOString();
      followUp2.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      res.json({ success: true, message: "Follow-up dismissed", data: followUp2 });
      return;
    }
    const followUp = await FollowUp.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          status: "dismissed",
          dismissedAt: /* @__PURE__ */ new Date()
        }
      },
      { new: true }
    );
    if (!followUp) {
      res.status(404).json({ success: false, error: "Follow-up record not found" });
      return;
    }
    res.json({ success: true, message: "Follow-up dismissed successfully", data: followUp });
  } catch (error) {
    next(error);
  }
}
async function sendFollowUp(req, res, next) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { message } = req.body;
    if (!message || typeof message !== "string" || !message.trim()) {
      res.status(400).json({ success: false, error: "A follow-up message content is required before sending." });
      return;
    }
    const trimmedMsg = message.trim();
    if (isUsingMemoryDB()) {
      const followUp2 = memoryStore.followUps.find(
        (f) => (f.id === id || f._id === id) && String(f.userId) === String(userId)
      );
      if (!followUp2) {
        res.status(404).json({ success: false, error: "Follow-up record not found" });
        return;
      }
      const inq2 = memoryStore.inquiries.find(
        (i) => (i.id === followUp2.inquiryId || i._id === followUp2.inquiryId) && String(i.userId) === String(userId)
      );
      if (!inq2) {
        res.status(404).json({ success: false, error: "Associated conversation inquiry not found" });
        return;
      }
      if (!inq2.conversationHistory || inq2.conversationHistory.length === 0) {
        inq2.conversationHistory = getConversationTimeline(inq2);
      }
      const newMsgId2 = "msg_reply_" + Date.now() + Math.random().toString(36).substring(2, 6);
      inq2.conversationHistory.push({
        id: newMsgId2,
        sender: "freelancer",
        type: "text",
        text: trimmedMsg,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      inq2.sentReply = trimmedMsg;
      inq2.status = "replied";
      inq2.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      followUp2.status = "completed";
      followUp2.completedAt = (/* @__PURE__ */ new Date()).toISOString();
      followUp2.sentMessage = trimmedMsg;
      followUp2.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      res.json({
        success: true,
        message: "Follow-up reply recorded and conversation updated",
        data: {
          followUp: followUp2,
          inquiry: inq2
        }
      });
      return;
    }
    const followUp = await FollowUp.findOne({ _id: id, userId });
    if (!followUp) {
      res.status(404).json({ success: false, error: "Follow-up record not found" });
      return;
    }
    const inq = await Inquiry.findOne({ _id: followUp.inquiryId, userId });
    if (!inq) {
      res.status(404).json({ success: false, error: "Associated conversation inquiry not found" });
      return;
    }
    const history = inq.conversationHistory && inq.conversationHistory.length > 0 ? inq.conversationHistory : getConversationTimeline(inq.toObject());
    const newMsgId = "msg_reply_" + Date.now() + Math.random().toString(36).substring(2, 6);
    history.push({
      id: newMsgId,
      sender: "freelancer",
      type: "text",
      text: trimmedMsg,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    inq.conversationHistory = history;
    inq.sentReply = trimmedMsg;
    inq.status = "replied";
    await inq.save();
    followUp.status = "completed";
    followUp.completedAt = /* @__PURE__ */ new Date();
    followUp.sentMessage = trimmedMsg;
    await followUp.save();
    res.json({
      success: true,
      message: "Follow-up reply recorded and conversation updated",
      data: {
        followUp,
        inquiry: inq
      }
    });
  } catch (error) {
    next(error);
  }
}

// src/server/routes/followUpRoutes.ts
var router7 = (0, import_express7.Router)();
router7.get("/", authMiddleware, getFollowUps);
router7.post("/generate", authMiddleware, generateFollowUp);
router7.post("/:id/schedule", authMiddleware, scheduleFollowUp);
router7.post("/:id/snooze", authMiddleware, snoozeFollowUp);
router7.post("/:id/dismiss", authMiddleware, dismissFollowUp);
router7.post("/:id/send", authMiddleware, sendFollowUp);
var followUpRoutes_default = router7;

// src/server/middleware/error.ts
function errorHandler(err, req, res, _next) {
  logger.error(`Error on ${req.method} ${req.url}: ${err?.message || err}`, err);
  if (err?.name === "GeminiQuotaExhaustedError" || err?.code === "GEMINI_QUOTA_EXHAUSTED") {
    res.status(429).json({
      success: false,
      error: "GEMINI_QUOTA_EXHAUSTED",
      message: err.message || "AI analysis cannot currently continue because the configured Gemini API quota has been exhausted. Please try again later or check your Gemini API plan."
    });
    return;
  }
  if (err?.name === "GeminiConfigError") {
    res.status(400).json({
      success: false,
      error: "GEMINI_CONFIGURATION_ERROR",
      message: "Gemini API key is missing or invalid in server environment."
    });
    return;
  }
  if (err?.name === "GeminiModelUnavailableError" || err?.code === "GEMINI_MODEL_UNAVAILABLE") {
    res.status(503).json({
      success: false,
      error: "GEMINI_MODEL_UNAVAILABLE",
      message: "AI model service is temporarily unavailable. Please try again in a few moments."
    });
    return;
  }
  const statusCode = Number(err.statusCode || err.status) || 500;
  const isProd = ENV.NODE_ENV === "production";
  const clientMessage = isProd && statusCode >= 500 ? "An unexpected internal server error occurred. Please try again later." : err.message || "An unexpected internal server error occurred";
  res.status(statusCode).json({
    success: false,
    error: clientMessage,
    ...ENV.NODE_ENV === "development" ? { stack: err.stack } : {}
  });
}

// src/server/app.ts
var import_node = require("@ghost-request/node");
function simpleCookieParser(req, _res, next) {
  const cookieHeader = req.headers.cookie;
  req.cookies = {};
  if (cookieHeader) {
    const pairs = cookieHeader.split(";");
    for (const pair of pairs) {
      const idx = pair.indexOf("=");
      if (idx > 0) {
        const key = pair.substring(0, idx).trim();
        const val = pair.substring(idx + 1).trim();
        try {
          req.cookies[key] = decodeURIComponent(val);
        } catch {
          req.cookies[key] = val;
        }
      }
    }
  }
  next();
}
var ghost = new import_node.GhostRequest({
  apiKey: process.env.GHOST_REQUEST_API_KEY,
  endpoint: process.env.GHOST_REQUEST_ENDPOINT,
  serviceName: "fiverr-ai-assistant-be1a",
  environment: ENV.NODE_ENV,
  enabled: true,
  sampleRate: 1,
  flushInterval: 3002,
  debug: true
});
function createApp() {
  const app = (0, import_express8.default)();
  app.use(securityHeadersMiddleware);
  app.use(requestLoggerMiddleware);
  app.use(
    (0, import_node.ghostExpressMiddleware)(ghost, {
      setResponseTraceHeader: true,
      captureHeaders: false
    })
  );
  app.use(
    (0, import_cors.default)({
      origin: true,
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With"
      ]
    })
  );
  app.use(import_express8.default.json({ limit: "10mb" }));
  app.use(import_express8.default.urlencoded({ limit: "10mb", extended: true }));
  app.use(simpleCookieParser);
  app.use(noSqlSanitizerMiddleware);
  app.get("/api/health", (_req, res) => {
    const dbStatus = getDbStatus();
    res.json({
      status: "healthy",
      service: "Freelancer AI Copilot Backend",
      version: "1.0.0",
      environment: ENV.NODE_ENV,
      database: dbStatus,
      uptime: process.uptime(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app.get("/api/ready", (_req, res) => {
    const dbStatus = getDbStatus();
    if (dbStatus.connected) {
      res.json({
        status: "ready",
        database: dbStatus
      });
    } else {
      res.status(503).json({
        status: "not_ready",
        database: dbStatus
      });
    }
  });
  app.get("/api/ghost-test", async (_req, res) => {
    try {
      const result = await ghost.trace(
        "ghost.integration.test",
        async () => ({
          message: "GhostRequest integration working",
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        }),
        { eventType: "db.query" }
      );
      res.json({
        success: true,
        service: "fiverr-ai-assistant-be1a",
        result
      });
    } catch {
      res.status(500).json({
        success: false,
        error: "GhostRequest trace test failed"
      });
    }
  });
  app.use("/api", apiGeneralRateLimiter);
  app.use("/api/auth", authRoutes_default);
  app.use("/api/profile", profileRoutes_default);
  app.use("/api/templates", templateRoutes_default);
  app.use("/api/notifications", notificationRoutes_default);
  app.use("/api/followups", followUpRoutes_default);
  app.use("/api/analytics", analyticsRoutes_default);
  app.use("/api/usage", usageRoutes_default);
  app.use((0, import_node.ghostExpressErrorMiddleware)(ghost));
  app.use(errorHandler);
  return app;
}

// server.ts
async function startServer() {
  await connectDB();
  const app = createApp();
  const PORT = 3002;
  if (ENV.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express9.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  const server = app.listen(PORT, "0.0.0.0", () => {
    logger.info(`[Freelancer Copilot Server] running on http://0.0.0.0:${PORT}`);
  });
  let isShuttingDown = false;
  const gracefulShutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info(`Received ${signal}. Gracefully shutting down server...`);
    server.close(async () => {
      logger.info("HTTP server closed.");
      try {
        await disconnectDB();
        logger.info("Database connections safely closed.");
      } catch (err) {
        logger.error("Error during database disconnection:", err);
      }
      process.exit(0);
    });
    setTimeout(() => {
      logger.error("Graceful shutdown timeout exceeded. Forcing termination.");
      process.exit(1);
    }, 1e4).unref();
  };
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
//# sourceMappingURL=server.cjs.map
