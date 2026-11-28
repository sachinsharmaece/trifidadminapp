// Ported from the reference (lib/client/apiError.ts): the code is the reference's; only import paths differ.
/** Extracts the { field, message, meta } shape from an API error response for display at the field. */
export async function readApiError(
  res: Response
): Promise<{ field: string | null; message: string; meta?: Record<string, unknown> }> {
  try {
    const data = await res.json();
    if (data?.error?.message) {
      return { field: data.error.field ?? null, message: data.error.message, meta: data.error.meta };
    }
  } catch {
    // fall through to generic message
  }
  return { field: null, message: "Something went wrong. Please try again." };
}
