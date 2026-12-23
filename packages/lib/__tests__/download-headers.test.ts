import { describe, expect, test } from "bun:test";
import { Hono } from "hono";
import {
  buildContentDisposition,
  encodeFilenameHeader,
} from "../download-headers";
import { ExcelMiddleware } from "../middlewares/excel.middleware";

const NON_LATIN = ["Отчёт о запасах.xlsx", "تقرير المخزون.xlsx"];

describe("encodeFilenameHeader", () => {
  test("keeps plain ASCII names unchanged", () => {
    expect(encodeFilenameHeader("Stock Report (1).xlsx")).toBe(
      "Stock Report (1).xlsx"
    );
  });

  test.each([...NON_LATIN, "Coverage 95%.xlsx", "a%20b.xlsx"])(
    "round-trips %p through a header",
    (name) => {
      const headers = new Headers();
      headers.set("Filename", encodeFilenameHeader(name));
      expect(decodeURIComponent(headers.get("Filename")!)).toBe(name);
    }
  );
});

describe("buildContentDisposition", () => {
  test("keeps the simple form for plain ASCII names", () => {
    expect(buildContentDisposition("Stock.xlsx")).toBe(
      'attachment; filename="Stock.xlsx"'
    );
  });

  test.each(NON_LATIN)("adds filename* for %p", (name) => {
    const headers = new Headers();
    headers.set("Content-Disposition", buildContentDisposition(name));
    const encoded = headers
      .get("Content-Disposition")!
      .split("filename*=UTF-8''")[1];
    expect(decodeURIComponent(encoded!)).toBe(name);
  });

  test("does not let a quote end the quoted name", () => {
    expect(buildContentDisposition('a"b.xlsx')).toBe(
      "attachment; filename=\"a_b.xlsx\"; filename*=UTF-8''a%22b.xlsx"
    );
  });
});

describe("ExcelMiddleware.handleExport", () => {
  test.each(["Отчёт", "تقرير", "Report"])(
    "downloads a file named %p",
    async (filename) => {
      const app = new Hono<{ Variables: { file: unknown } }>();
      app.get("/export", new ExcelMiddleware().handleExport, async (c) => {
        // Like the real export routes: only store the file, return nothing.
        c.set("file", { filename, buffer: Buffer.from("data") });
        return undefined as unknown as Response;
      });

      const res = await app.request("/export");

      expect(res.status).toBe(200);
      expect(await res.text()).toBe("data");
      expect(decodeURIComponent(res.headers.get("Filename")!)).toBe(
        `${filename}.xlsx`
      );
    }
  );
});
