import { describe, expect, it } from "vitest";
import { createUserFormSchema, usersPageSchema } from "./users.schema";

const t = (key: string) => key;

describe("createUserFormSchema", () => {
  const schema = createUserFormSchema(t);

  it("accepts a valid user", () => {
    const parsed = schema.parse({
      name: "  Ava Stone ",
      email: "ava@example.com",
      role: "viewer",
      status: "active",
    });
    expect(parsed.name).toBe("Ava Stone");
  });

  it("rejects a bad email and unknown role with translated keys", () => {
    const result = schema.safeParse({
      name: "A",
      email: "nope",
      role: "root",
      status: "active",
    });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((i) => i.message);
    expect(messages).toContain("email");
    expect(messages).toContain("required");
  });
});

describe("usersPageSchema", () => {
  it("parses the list envelope", () => {
    const page = usersPageSchema.parse({
      data: [
        {
          id: 1,
          name: "A",
          email: "a@x.io",
          role: "admin",
          status: "active",
          createdAt: "2026-01-01",
        },
      ],
      meta: { total: 1, page: 1, pageSize: 10 },
    });
    expect(page.data[0].id).toBe("1");
  });
});
