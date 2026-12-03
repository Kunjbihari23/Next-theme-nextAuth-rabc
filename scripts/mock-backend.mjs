// Dev/e2e ONLY. Tiny in-memory backend that mimics a real API so the panel can run end to end.
// Never shipped. Run: node scripts/mock-backend.mjs   (PORT=4010 ACCESS_TTL=60)
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 4010);
const ACCESS_TTL = Number(process.env.ACCESS_TTL ?? 60); // seconds; short on purpose (proves refresh)
const REFRESH_TTL = 60 * 60 * 24 * 7;
const PASSWORD = "Password123!";

const ROLE_PERMISSIONS = {
  admin: ["dashboard.view", "users.manage"],
  manager: ["dashboard.view", "users.view", "users.create", "users.update"],
  viewer: ["dashboard.view", "users.view"],
};

const FIRST = [
  "Ava",
  "Liam",
  "Noah",
  "Emma",
  "Mia",
  "Lucas",
  "Zoe",
  "Ethan",
  "Ivy",
  "Owen",
  "Lena",
  "Omar",
  "Nora",
  "Ravi",
  "Sara",
  "Theo",
  "Yara",
  "Kai",
  "Iris",
];
const LAST = [
  "Stone",
  "Reed",
  "Park",
  "Diaz",
  "Khan",
  "Moss",
  "Ford",
  "Lane",
  "Hart",
  "Webb",
  "Cole",
  "Shaw",
];
const ROLES = ["admin", "manager", "viewer"];
const STATUSES = ["active", "invited", "suspended"];

let users;
let stats;
// __reset reseeds data only; sessions survive so parallel specs are not logged out.
const accessTokens = new Map(); // token -> { userId, expiresAt }
const refreshTokens = new Map(); // token -> { userId, expiresAt }

function seed() {
  const base = Date.UTC(2026, 0, 5);
  users = [
    {
      id: "u-admin",
      name: "Alex Admin",
      email: "admin@example.com",
      role: "admin",
      status: "active",
      createdAt: new Date(base).toISOString(),
    },
    {
      id: "u-viewer",
      name: "Vera Viewer",
      email: "viewer@example.com",
      role: "viewer",
      status: "active",
      createdAt: new Date(base + 864e5).toISOString(),
    },
  ];
  for (let i = 0; i < 55; i++) {
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 7) % LAST.length];
    users.push({
      id: `u-${String(i + 1).padStart(3, "0")}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${i + 1}@example.com`.toLowerCase(),
      role: ROLES[(i * 5) % 3 === 0 ? 0 : (i % 2) + 1],
      status: STATUSES[i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0],
      createdAt: new Date(base + (i + 2) * 5 * 864e5).toISOString(),
    });
  }
}
seed();
stats = { refreshCalls: 0 };

function issueTokens(userId) {
  const accessToken = `at_${randomUUID()}`;
  const refreshToken = `rt_${randomUUID()}`;
  accessTokens.set(accessToken, { userId, expiresAt: Date.now() + ACCESS_TTL * 1000 });
  refreshTokens.set(refreshToken, { userId, expiresAt: Date.now() + REFRESH_TTL * 1000 });
  return { accessToken, refreshToken, expiresIn: ACCESS_TTL, refreshExpiresIn: REFRESH_TTL };
}

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(body === undefined ? "" : JSON.stringify(body));
}
const fail = (res, status, message, code, errors) => send(res, status, { message, code, errors });

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return {};
  }
}

function currentUser(req) {
  const token = (req.headers.authorization ?? "").replace(/^Bearer /, "");
  const entry = accessTokens.get(token);
  if (!entry || entry.expiresAt < Date.now()) return null;
  return users.find((u) => u.id === entry.userId) ?? null;
}

function can(user, permission) {
  const granted = ROLE_PERMISSIONS[user.role] ?? [];
  return granted.includes(permission) || granted.includes(`${permission.split(".")[0]}.manage`);
}

function validateUser(body, ignoreId) {
  const errors = {};
  if (!body.name || String(body.name).trim().length === 0) errors.name = ["Name is required"];
  if (!/^\S+@\S+\.\S+$/.test(body.email ?? "")) errors.email = ["Enter a valid email"];
  else if (
    users.some(
      (u) => u.email.toLowerCase() === String(body.email).toLowerCase() && u.id !== ignoreId,
    )
  )
    errors.email = ["This email is already in use"];
  if (!ROLES.includes(body.role)) errors.role = ["Invalid role"];
  if (!STATUSES.includes(body.status)) errors.status = ["Invalid status"];
  return Object.keys(errors).length ? errors : null;
}

function listUsers(url) {
  const q = (url.searchParams.get("q") ?? "").toLowerCase();
  const role = url.searchParams.get("role");
  const status = url.searchParams.get("status");
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize")) || 20));
  const [sortField, sortDir] = (url.searchParams.get("sort") ?? "createdAt.desc").split(".");
  let rows = users.filter(
    (u) =>
      (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
      (!role || u.role === role) &&
      (!status || u.status === status),
  );
  if (["name", "email", "role", "status", "createdAt"].includes(sortField)) {
    rows = [...rows].sort(
      (a, b) =>
        String(a[sortField]).localeCompare(String(b[sortField])) * (sortDir === "desc" ? -1 : 1),
    );
  }
  return {
    data: rows.slice((page - 1) * pageSize, page * pageSize),
    meta: { total: rows.length, page, pageSize },
  };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const path = url.pathname;
  const method = req.method;
  try {
    // --- test helpers -------------------------------------------------------------------------
    if (path === "/__reset" && method === "POST")
      return (seed(), send(res, 200, { data: { ok: true } }));
    if (path === "/__stats") return send(res, 200, { data: stats });
    if (path === "/health") return send(res, 200, { data: { ok: true } });

    // --- auth (public) ------------------------------------------------------------------------
    if (path === "/auth/login" && method === "POST") {
      const body = await readBody(req);
      const user = users.find((u) => u.email === String(body.email ?? "").toLowerCase());
      if (!user || body.password !== PASSWORD || user.status === "suspended")
        return fail(res, 401, "Invalid email or password", "unauthorized");
      return send(res, 200, { data: issueTokens(user.id) });
    }
    if (path === "/auth/refresh" && method === "POST") {
      stats.refreshCalls += 1;
      const { refreshToken } = await readBody(req);
      const entry = refreshTokens.get(refreshToken);
      // Rotation: a refresh token works exactly once.
      refreshTokens.delete(refreshToken);
      if (!entry || entry.expiresAt < Date.now())
        return fail(res, 401, "Refresh token invalid", "unauthorized");
      return send(res, 200, { data: issueTokens(entry.userId) });
    }
    if (path === "/auth/logout" && method === "POST") {
      const { refreshToken } = await readBody(req);
      refreshTokens.delete(refreshToken);
      return send(res, 204);
    }
    if (path === "/auth/forgot-password" && method === "POST")
      return send(res, 200, { data: { ok: true } });
    if (path === "/auth/reset-password" && method === "POST") {
      const body = await readBody(req);
      if (!body.token)
        return fail(res, 422, "Invalid reset link", "validation", {
          password: ["This reset link is invalid or expired"],
        });
      return send(res, 200, { data: { ok: true } });
    }

    // --- protected -----------------------------------------------------------------------------
    const me = currentUser(req);
    if (!me) return fail(res, 401, "Unauthorized", "unauthorized");
    const guard = (permission) =>
      can(me, permission) ? false : (fail(res, 403, "Forbidden", "forbidden"), true);

    if (path === "/auth/me")
      return send(res, 200, { data: { ...me, permissions: ROLE_PERMISSIONS[me.role] } });

    if (path === "/auth/change-password" && method === "POST") {
      const body = await readBody(req);
      if (body.currentPassword !== PASSWORD)
        return fail(res, 422, "Current password is wrong", "validation", {
          currentPassword: ["Current password is wrong"],
        });
      return send(res, 200, { data: { ok: true } });
    }

    if (path === "/dashboard/stats" && method === "GET") {
      if (guard("dashboard.view")) return;
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const signups = months.map((month, i) => ({
        month,
        count: users.filter((u) => new Date(u.createdAt).getUTCMonth() === i).length,
      }));
      const count = (s) => users.filter((u) => u.status === s).length;
      return send(res, 200, {
        data: {
          totalUsers: users.length,
          activeUsers: count("active"),
          invitedUsers: count("invited"),
          suspendedUsers: count("suspended"),
          signups,
        },
      });
    }

    if (path === "/users" && method === "GET")
      return guard("users.view") || send(res, 200, listUsers(url));
    if (path === "/users" && method === "POST") {
      if (guard("users.create")) return;
      const body = await readBody(req);
      const errors = validateUser(body);
      if (errors) return fail(res, 422, "Validation failed", "validation", errors);
      const user = {
        id: `u-${randomUUID().slice(0, 8)}`,
        name: body.name.trim(),
        email: body.email.toLowerCase(),
        role: body.role,
        status: body.status,
        createdAt: new Date().toISOString(),
      };
      users.unshift(user);
      return send(res, 201, { data: user });
    }
    if (path === "/users/bulk-delete" && method === "POST") {
      if (guard("users.delete")) return;
      const { ids = [] } = await readBody(req);
      users = users.filter((u) => !ids.includes(u.id) || u.id === me.id);
      return send(res, 204);
    }
    const match = path.match(/^\/users\/([^/]+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const index = users.findIndex((u) => u.id === id);
      if (method === "GET")
        return (
          guard("users.view") ||
          (index < 0
            ? fail(res, 404, "Not found", "not_found")
            : send(res, 200, { data: users[index] }))
        );
      if (method === "PATCH") {
        if (guard("users.update")) return;
        if (index < 0) return fail(res, 404, "Not found", "not_found");
        const body = { ...users[index], ...(await readBody(req)) };
        const errors = validateUser(body, id);
        if (errors) return fail(res, 422, "Validation failed", "validation", errors);
        users[index] = {
          ...users[index],
          name: body.name.trim(),
          email: body.email.toLowerCase(),
          role: body.role,
          status: body.status,
        };
        return send(res, 200, { data: users[index] });
      }
      if (method === "DELETE") {
        if (guard("users.delete")) return;
        if (index < 0) return fail(res, 404, "Not found", "not_found");
        if (id === me.id) return fail(res, 409, "You cannot delete yourself", "conflict");
        users.splice(index, 1);
        return send(res, 204);
      }
    }
    return fail(res, 404, "Not found", "not_found");
  } catch (error) {
    console.error(error);
    return fail(res, 500, "Internal error", "server");
  }
});

server.listen(PORT, () =>
  console.log(`mock backend on http://localhost:${PORT} (access TTL ${ACCESS_TTL}s)`),
);
