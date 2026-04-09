function nowIso() {
  return new Date().toISOString();
}

function randId(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}${Date.now().toString(16)}`;
}

function load(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

const KEYS = {
  users: "bt_local_users",
  bugs: "bt_local_bugs",
  comments: "bt_local_comments",
  token: "bt_token",
  user: "bt_user",
};

function getAuthUserId(headers) {
  const auth = headers?.Authorization || headers?.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : localStorage.getItem(KEYS.token);
  if (!token) return null;
  // token format: "local:<userId>"
  if (!token.startsWith("local:")) return null;
  return token.slice("local:".length);
}

function requireAuth(userId) {
  if (!userId) {
    const err = new Error("Missing auth token");
    err.status = 401;
    throw err;
  }
}

function pickUser(u) {
  return { id: u.id, name: u.name, email: u.email, avatarColor: u.avatarColor };
}

export async function localApi(path, { method = "GET", body, headers } = {}) {
  const users = load(KEYS.users, []);
  const bugs = load(KEYS.bugs, []);
  const comments = load(KEYS.comments, []);

  const userId = getAuthUserId(headers);

  // AUTH
  if (path === "/api/auth/register" && method === "POST") {
    const { name, email, password } = body || {};
    if (!name || !email || !password) {
      const err = new Error("Invalid input");
      err.status = 400;
      throw err;
    }
    if (users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
      const err = new Error("Email already in use");
      err.status = 409;
      throw err;
    }
    const user = {
      id: randId("u"),
      name: String(name),
      email: String(email).toLowerCase(),
      password: String(password),
      avatarColor: ["#7c3aed", "#06b6d4", "#22c55e", "#f97316", "#e11d48"][Math.floor(Math.random() * 5)],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    users.push(user);
    save(KEYS.users, users);
    const token = `local:${user.id}`;
    localStorage.setItem(KEYS.token, token);
    localStorage.setItem(KEYS.user, JSON.stringify(pickUser(user)));
    return { token, user: pickUser(user) };
  }

  if (path === "/api/auth/login" && method === "POST") {
    const { email, password } = body || {};
    const user = users.find((u) => u.email === String(email).toLowerCase());
    if (!user || user.password !== String(password)) {
      const err = new Error("Invalid email or password");
      err.status = 401;
      throw err;
    }
    const token = `local:${user.id}`;
    localStorage.setItem(KEYS.token, token);
    localStorage.setItem(KEYS.user, JSON.stringify(pickUser(user)));
    return { token, user: pickUser(user) };
  }

  if (path === "/api/auth/me" && method === "GET") {
    requireAuth(userId);
    const user = users.find((u) => u.id === userId);
    if (!user) {
      const err = new Error("User not found");
      err.status = 401;
      throw err;
    }
    return { user: pickUser(user) };
  }

  // BUGS
  if (path.startsWith("/api/bugs") && method === "GET") {
    requireAuth(userId);

    // detail: /api/bugs/:id
    const m = path.match(/^\/api\/bugs\/([^/?#]+)$/);
    if (m) {
      const id = m[1];
      const bug = bugs.find((b) => b._id === id);
      if (!bug) {
        const err = new Error("Bug not found");
        err.status = 404;
        throw err;
      }

      const bugComments = comments
        .filter((c) => c.bugId === id)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map((c) => ({
          ...c,
          author: users.find((u) => u.id === c.authorId) ? pickUser(users.find((u) => u.id === c.authorId)) : null,
        }));

      return {
        bug: {
          ...bug,
          reporter: pickUser(users.find((u) => u.id === bug.reporterId)),
          assignee: bug.assigneeId ? pickUser(users.find((u) => u.id === bug.assigneeId)) : null,
        },
        comments: bugComments,
      };
    }

    // list: /api/bugs?...
    const url = new URL(`http://local${path.replace("/api/bugs", "/api/bugs")}`);
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const status = (url.searchParams.get("status") || "").trim();
    const priority = (url.searchParams.get("priority") || "").trim();

    let out = bugs.slice();
    if (status) out = out.filter((b) => b.status === status);
    if (priority) out = out.filter((b) => b.priority === priority);
    if (q) out = out.filter((b) => b.title.toLowerCase().includes(q) || (b.description || "").toLowerCase().includes(q));

    out.sort((a, b) => {
      if (a.status !== b.status) return a.status.localeCompare(b.status);
      if ((a.rank ?? 0) !== (b.rank ?? 0)) return (a.rank ?? 0) - (b.rank ?? 0);
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

    return {
      bugs: out.map((b) => ({
        ...b,
        reporter: pickUser(users.find((u) => u.id === b.reporterId)),
        assignee: b.assigneeId ? pickUser(users.find((u) => u.id === b.assigneeId)) : null,
      })),
    };
  }

  if (path === "/api/bugs" && method === "POST") {
    requireAuth(userId);
    const { title, description = "", priority = "medium", status = "open" } = body || {};
    if (!title || String(title).trim().length < 2) {
      const err = new Error("Invalid input");
      err.status = 400;
      throw err;
    }
    const rank = bugs.filter((b) => b.status === status).length;
    const bug = {
      _id: randId("b"),
      title: String(title).trim(),
      description: String(description || ""),
      status,
      priority,
      reporterId: userId,
      assigneeId: null,
      rank,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    bugs.push(bug);
    save(KEYS.bugs, bugs);
    return {
      bug: {
        ...bug,
        reporter: pickUser(users.find((u) => u.id === bug.reporterId)),
        assignee: null,
      },
    };
  }

  if (path.match(/^\/api\/bugs\/[^/]+$/) && method === "PATCH") {
    requireAuth(userId);
    const id = path.split("/").pop();
    const idx = bugs.findIndex((b) => b._id === id);
    if (idx < 0) {
      const err = new Error("Bug not found");
      err.status = 404;
      throw err;
    }
    const next = { ...bugs[idx], ...(body || {}), updatedAt: nowIso() };
    bugs[idx] = next;
    save(KEYS.bugs, bugs);
    return {
      bug: {
        ...next,
        reporter: pickUser(users.find((u) => u.id === next.reporterId)),
        assignee: next.assigneeId ? pickUser(users.find((u) => u.id === next.assigneeId)) : null,
      },
    };
  }

  if (path.match(/^\/api\/bugs\/[^/]+$/) && method === "DELETE") {
    requireAuth(userId);
    const id = path.split("/").pop();
    const idx = bugs.findIndex((b) => b._id === id);
    if (idx < 0) {
      const err = new Error("Bug not found");
      err.status = 404;
      throw err;
    }
    bugs.splice(idx, 1);
    save(KEYS.bugs, bugs);
    save(KEYS.comments, comments.filter((c) => c.bugId !== id));
    return null;
  }

  // COMMENTS
  if (path.match(/^\/api\/bugs\/[^/]+\/comments$/) && method === "POST") {
    requireAuth(userId);
    const bugId = path.split("/")[3];
    const bug = bugs.find((b) => b._id === bugId);
    if (!bug) {
      const err = new Error("Bug not found");
      err.status = 404;
      throw err;
    }
    const { body: text } = body || {};
    if (!text || !String(text).trim()) {
      const err = new Error("Invalid input");
      err.status = 400;
      throw err;
    }
    const comment = {
      _id: randId("c"),
      bugId,
      authorId: userId,
      body: String(text),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    comments.push(comment);
    save(KEYS.comments, comments);
    return { comment: { ...comment, author: pickUser(users.find((u) => u.id === userId)) } };
  }

  const err = new Error("Not implemented in local mode");
  err.status = 501;
  throw err;
}

