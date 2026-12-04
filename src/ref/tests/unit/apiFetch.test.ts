// Ported from the reference (tests/unit/apiFetch.test.ts): the code is the reference's; only import paths differ.
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";

/** What apiFetch hands to fetch, as the server would receive it. */
async function sent(init: RequestInit) {
  const fetchMock = vi.fn(async () => new Response());
  vi.stubGlobal("fetch", fetchMock);
  await apiFetch("http://test/api", init);
  const [url, passed] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  return new Request(url, passed);
}

describe("apiFetch", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("a file upload stays multipart, so the server can read the file", async () => {
    const form = new FormData();
    form.append("file", new File(["%PDF-1.4"], "bill.pdf", { type: "application/pdf" }));
    const request = await sent({ method: "POST", body: form });
    expect(request.headers.get("Content-Type")).toMatch(/^multipart\/form-data; boundary=/);
    expect(((await request.formData()).get("file") as File).name).toBe("bill.pdf");
    expect(request.headers.get("Idempotency-Key")).toBeTruthy();
  });

  it("a JSON body is still labelled as JSON", async () => {
    const request = await sent({ method: "POST", body: JSON.stringify({ a: 1 }) });
    expect(request.headers.get("Content-Type")).toBe("application/json");
    expect(request.headers.get("Idempotency-Key")).toBeTruthy();
  });
});
