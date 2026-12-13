import type {
  AFPLabApiSpecimen,
  AFPLabApiValidationError,
  AFPLabCreateRequest,
  AFPLabReportPage,
  AFPLabReportResponse,
} from "./afpLabApi.types";

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isText = (value: unknown): value is string => typeof value === "string";

const isNullableText = (value: unknown): value is string | null =>
  value === null || isText(value);

const isPositiveId = (value: unknown): value is number =>
  Number.isSafeInteger(value) && typeof value === "number" && value > 0;

const isYesNo = (value: unknown): value is "yes" | "no" | null =>
  value === "yes" || value === "no" || value === null;

const isDate = (value: unknown): value is string | null =>
  value === null || (isText(value) && /^\d{2}-\d{2}-\d{4}$/.test(value));

function isSpecimen(value: unknown): value is AFPLabApiSpecimen {
  if (!isObject(value) || typeof value.available !== "boolean") {
    return false;
  }

  const valid =
    isNullableText(value.specimenId) &&
    isDate(value.dateCollected) &&
    isDate(value.dateSentToNPML) &&
    isDate(value.dateReceived) &&
    isYesNo(value.cold) &&
    isYesNo(value.moist) &&
    isYesNo(value.sufficientQuantity) &&
    isYesNo(value.leakage) &&
    isNullableText(value.result);

  if (!valid) return false;

  if (!value.available) {
    return [
      "specimenId",
      "dateCollected",
      "dateSentToNPML",
      "dateReceived",
      "cold",
      "moist",
      "sufficientQuantity",
      "leakage",
      "result",
    ].every((field) => value[field] === null);
  }

  return (
    ["dateCollected", "dateSentToNPML", "dateReceived"].every((field) =>
      isText(value[field]),
    ) &&
    ["cold", "moist", "sufficientQuantity", "leakage"].every(
      (field) => value[field] === "yes" || value[field] === "no",
    )
  );
}

export function isAFPLabReportResponse(
  value: unknown,
): value is AFPLabReportResponse {
  if (
    !isObject(value) ||
    !isPositiveId(value.id) ||
    !isText(value.caseId) ||
    !isText(value.createdAt) ||
    !isText(value.updatedAt) ||
    !isObject(value.specimens) ||
    !isObject(value.deliveredBy) ||
    !isObject(value.receivedBy)
  ) {
    return false;
  }

  const delivering = value.deliveredBy;
  const receiving = value.receivedBy;

  return (
    isSpecimen(value.specimens.specimen1) &&
    isSpecimen(value.specimens.specimen2) &&
    isText(delivering.name) &&
    isText(delivering.designation) &&
    isNullableText(delivering.signatureReference) &&
    isText(delivering.date) &&
    isText(receiving.name) &&
    isText(receiving.designation) &&
    isNullableText(receiving.signature) &&
    isText(receiving.date) &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    !Number.isNaN(Date.parse(value.updatedAt))
  );
}

function isReportPage(value: unknown): value is AFPLabReportPage {
  return (
    isObject(value) &&
    Array.isArray(value.items) &&
    value.items.every(isAFPLabReportResponse) &&
    typeof value.total === "number" &&
    Number.isSafeInteger(value.total) &&
    value.total >= 0 &&
    typeof value.limit === "number" &&
    Number.isInteger(value.limit) &&
    value.limit >= 1 &&
    value.limit <= 100 &&
    typeof value.offset === "number" &&
    Number.isInteger(value.offset) &&
    value.offset >= 0
  );
}

export class AFPLabApiError extends Error {
  public readonly status: number | null;
  public readonly validation: AFPLabApiValidationError | null;
  public readonly uncertainWrite: boolean;

  constructor(
    status: number | null,
    message: string,
    validation: AFPLabApiValidationError | null = null,
    uncertainWrite = false,
  ) {
    super(message);

    this.name = "AFPLabApiError";
    this.status = status;
    this.validation = validation;
    this.uncertainWrite = uncertainWrite;
  }
}

const statusMessages: Readonly<Record<number, string>> = {
  400: "The request could not be processed.",
  403: "Local API access denied. Check the backend development settings.",
  404: "Laboratory report not found.",
  409: "This report conflicts with stored data or its case reference.",
  413: "The laboratory request is too large.",
  415: "The backend rejected the request content type.",
  422: "Please correct the highlighted fields.",
  500: "The laboratory server encountered an error.",
  503: "The database is temporarily unavailable.",
};

function parseValidation(value: unknown): AFPLabApiValidationError | null {
  if (!isObject(value) || !isObject(value.errors)) {
    return null;
  }

  const errors: Record<string, string> = {};

  for (const [path, message] of Object.entries(value.errors)) {
    if (isText(message)) {
      errors[path] = message;
    }
  }

  return {
    errors,
    ...(isText(value.formError) ? { formError: value.formError } : {}),
  };
}

function getBaseUrl(): string {
  const candidate = import.meta.env.VITE_AFP_LAB_API_BASE_URL;

  if (!candidate || typeof candidate !== "string") {
    throw new AFPLabApiError(
      null,
      "Set VITE_AFP_LAB_API_BASE_URL to your local backend URL.",
    );
  }

  let parsed: URL;

  try {
    parsed = new URL(candidate);
  } catch {
    throw new AFPLabApiError(null, "Invalid local backend URL configuration.");
  }

  if (
    parsed.protocol !== "http:" ||
    !["127.0.0.1", "localhost", "[::1]"].includes(parsed.hostname) ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash
  ) {
    throw new AFPLabApiError(
      null,
      "The AFP laboratory API must use a local HTTP origin.",
    );
  }

  return parsed.origin;
}

type Method = "GET" | "POST" | "PUT";

async function request<T>(
  method: Method,
  path: string,
  check: (value: unknown) => value is T,
  options: {
    payload?: AFPLabCreateRequest;
    signal?: AbortSignal;
    timeoutMs?: number;
  } = {},
): Promise<T> {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 15000;

  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onAbort = () => controller.abort();

  options.signal?.addEventListener("abort", onAbort, { once: true });

  if (options.signal?.aborted) {
    controller.abort();
  }

  try {
    const response = await fetch(`${getBaseUrl()}${path}`, {
      method,
      headers: options.payload
        ? { "Content-Type": "application/json" }
        : undefined,
      body: options.payload ? JSON.stringify(options.payload) : undefined,
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store",
    });

    const raw = await response.text();

    let data: unknown = null;

    if (raw) {
      try {
        data = JSON.parse(raw) as unknown;
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      throw new AFPLabApiError(
        response.status,
        statusMessages[response.status] ?? "The laboratory request failed.",
        response.status === 422 ? parseValidation(data) : null,
      );
    }

    if (!check(data)) {
      throw new AFPLabApiError(
        response.status,
        "The server returned an unexpected response. Verify the saved report before retrying.",
        null,
        method === "POST",
      );
    }

    return data;
  } catch (error: unknown) {
    if (error instanceof AFPLabApiError) {
      throw error;
    }

    if (options.signal?.aborted && !timedOut) {
      throw new AFPLabApiError(null, "Request cancelled.", null, false);
    }

    throw new AFPLabApiError(
      null,
      timedOut
        ? "The laboratory request timed out."
        : "Cannot reach the local laboratory API.",
      null,
      method === "POST",
    );
  } finally {
    clearTimeout(timer);

    options.signal?.removeEventListener("abort", onAbort);
  }
}

export const createAFPLabReport = (payload: AFPLabCreateRequest) =>
  request("POST", "/api/v1/afp-lab/reports", isAFPLabReportResponse, {
    payload,
  });

export const getAFPLabReport = (reportId: number, signal?: AbortSignal) => {
  if (!isPositiveId(reportId)) {
    throw new AFPLabApiError(null, "Invalid laboratory report ID.");
  }

  return request(
    "GET",
    `/api/v1/afp-lab/reports/${reportId}`,
    isAFPLabReportResponse,
    { signal },
  );
};

export const getAFPLabReportsByCase = (
  caseId: string,
  pagination: {
    limit?: number;
    offset?: number;
  } = {},
  signal?: AbortSignal,
) => {
  if (!caseId.trim() || caseId.length > 80) {
    throw new AFPLabApiError(null, "Enter a valid case ID.");
  }

  const limit = pagination.limit ?? 20;
  const offset = pagination.offset ?? 0;

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isInteger(offset) ||
    offset < 0
  ) {
    throw new AFPLabApiError(null, "Invalid report pagination.");
  }

  const query = new URLSearchParams({
    caseId: caseId.trim(),
    limit: String(limit),
    offset: String(offset),
  });

  return request(
    "GET",
    `/api/v1/afp-lab/reports?${query.toString()}`,
    isReportPage,
    { signal },
  );
};

export const updateAFPLabReport = (
  reportId: number,
  payload: AFPLabCreateRequest,
) => {
  if (!isPositiveId(reportId)) {
    throw new AFPLabApiError(null, "Invalid laboratory report ID.");
  }

  return request(
    "PUT",
    `/api/v1/afp-lab/reports/${reportId}`,
    isAFPLabReportResponse,
    { payload },
  );
};
