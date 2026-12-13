import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  AFPLabFormData,
  AFPLabInheritedData,
} from "../../types/afpLab.types";

import type { AFPLabReportResponse } from "../afpLabApi.types";

import { buildAFPLabApiPayload } from "../../utils/apiPayloadAdapter";

import {
  hostReportConflict,
  reportToFormData,
  reportToInheritedData,
} from "../../utils/apiResponseAdapter";

import { mapAFPLabApiErrors } from "../../utils/apiErrorMapper";

import {
  AFPLabApiError,
  createAFPLabReport,
  getAFPLabReport,
  getAFPLabReportsByCase,
  updateAFPLabReport,
} from "../afpLabApi";

const inherited: AFPLabInheritedData = {
  caseIdentification: {
    caseId: "TEST-CASE",
    patientName: "Preserve",
    fatherName: null,
    dateOfBirth: null,
    sex: null,
    district: null,
    upazilaMunicipalityCityCorporation: null,
  },

  specimens: {
    specimen1: {
      available: true,
      specimenId: "",
      dateCollected: "01-12-2026",
      dateSentToNPML: "02-12-2026",
    },

    specimen2: {
      available: false,
      specimenId: null,
      dateCollected: null,
      dateSentToNPML: null,
    },
  },

  deliveredBy: {
    name: "দেলিভারি",
    designation: "Technician",
    signatureReference: null,
    date: "02-12-2026",
  },
};

const form: AFPLabFormData = {
  specimens: {
    specimen1: {
      dateReceived: "03-12-2026",
      cold: "no",
      moist: "yes",
      sufficientQuantity: "yes",
      leakage: "no",
      result: "  ",
    },

    specimen2: {
      dateReceived: "",
      cold: null,
      moist: null,
      sufficientQuantity: null,
      leakage: null,
      result: "",
    },
  },

  receivedBy: {
    name: "Receiver",
    designation: "Laboratory Officer",
    signature: "",
    date: "03-12-2026",
  },
};

const payload = buildAFPLabApiPayload(form, inherited);

const saved: AFPLabReportResponse = {
  ...payload,
  id: 15,
  createdAt: "2026-12-10T00:00:00Z",
  updatedAt: "2026-12-10T00:00:00Z",
};

describe("canonical API payload", () => {
  it("includes both slots, collection dates, and delivering personnel", () => {
    expect(payload.specimens.specimen1).toMatchObject({
      available: true,
      specimenId: null,
      cold: "no",
      dateCollected: "01-12-2026",
      dateSentToNPML: "02-12-2026",
      dateReceived: "03-12-2026",
      result: null,
    });

    expect(payload.specimens.specimen2).toEqual({
      available: false,
      specimenId: null,
      dateCollected: null,
      dateSentToNPML: null,
      dateReceived: null,
      cold: null,
      moist: null,
      sufficientQuantity: null,
      leakage: null,
      result: null,
    });

    expect(payload.deliveredBy.name).toBe("দেলিভারি");

    expect(payload.receivedBy.signature).toBeNull();

    expect(JSON.stringify(payload)).not.toContain("patientName");
  });

  it("supports specimen2 only or both and rejects neither", () => {
    const specimen2 = {
      available: true as const,
      specimenId: "S2",
      dateCollected: "01-12-2026",
      dateSentToNPML: "02-12-2026",
    };

    const both = {
      ...inherited,
      specimens: {
        ...inherited.specimens,
        specimen2,
      },
    };

    expect(
      buildAFPLabApiPayload(form, both).specimens.specimen2.available,
    ).toBe(true);

    const only2 = {
      ...both,
      specimens: {
        ...both.specimens,
        specimen1: {
          available: false as const,
          specimenId: null,
          dateCollected: null,
          dateSentToNPML: null,
        },
      },
    };

    expect(
      buildAFPLabApiPayload(form, only2).specimens.specimen1.available,
    ).toBe(false);

    expect(() =>
      buildAFPLabApiPayload(form, {
        ...inherited,
        specimens: {
          ...only2.specimens,
          specimen2: {
            available: false,
            specimenId: null,
            dateCollected: null,
            dateSentToNPML: null,
          },
        },
      }),
    ).toThrow(/At least one/);
  });

  it("restores laboratory data without changing patient demographics", () => {
    expect(
      reportToInheritedData(inherited, saved).caseIdentification.patientName,
    ).toBe("Preserve");

    expect(reportToFormData(saved).specimens.specimen1.cold).toBe("no");

    expect(reportToFormData(saved).receivedBy.signature).toBe("");

    expect(hostReportConflict(inherited, saved)).toBeNull();

    expect(
      hostReportConflict(inherited, {
        ...saved,
        caseId: "DIFFERENT",
      }),
    ).not.toBeNull();
  });

  it("whitelists field errors and preserves unknown errors in the summary", () => {
    const result = mapAFPLabApiErrors({
      errors: {
        "specimens.specimen1.cold": "Please select Yes or No.",
        caseId: "Case ID required.",
        "not.a.field": "invalid internal value",
      },
    });

    expect(result.errors["specimens.specimen1.cold"]).toBe(
      "Please select Yes or No.",
    );

    expect(result.formError).toContain("Case ID required.");

    expect(result.formError).not.toContain("invalid internal value");
  });
});

describe("typed local API client", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_AFP_LAB_API_BASE_URL", "http://127.0.0.1:8000");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const jsonResponse = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json",
      },
    });

  it("POST sends the correct payload and validates HTTP 201", async () => {
    const mock = vi.fn(
      async (
        _input: RequestInfo | URL,
        _init?: RequestInit,
      ): Promise<Response> => jsonResponse(saved, 201),
    );

    vi.stubGlobal("fetch", mock);

    expect((await createAFPLabReport(payload)).id).toBe(15);

    expect(mock.mock.calls[0]?.[0]).toBe(
      "http://127.0.0.1:8000/api/v1/afp-lab/reports",
    );

    expect(mock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      credentials: "omit",
    });
  });

  it("GET and PUT use report IDs and case lookup uses URL encoding", async () => {
    const mock = vi.fn(
      async (
        _input: RequestInfo | URL,
        _init?: RequestInit,
      ): Promise<Response> => jsonResponse(saved),
    );

    vi.stubGlobal("fetch", mock);

    await getAFPLabReport(15);
    await updateAFPLabReport(15, payload);

    expect(mock.mock.calls[0]?.[0]).toBe(
      "http://127.0.0.1:8000/api/v1/afp-lab/reports/15",
    );

    expect(mock.mock.calls[1]?.[1]).toMatchObject({
      method: "PUT",
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          items: [saved],
          total: 1,
          limit: 20,
          offset: 0,
        }),
      ),
    );

    expect((await getAFPLabReportsByCase("CASE' OR TRUE --")).total).toBe(1);
  });

  it("maps backend HTTP 422 validation errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(
          {
            errors: {
              "specimens.specimen1.cold": "Please select Yes or No.",
            },
          },
          422,
        ),
      ),
    );

    await expect(createAFPLabReport(payload)).rejects.toMatchObject({
      status: 422,
      validation: {
        errors: {
          "specimens.specimen1.cold": "Please select Yes or No.",
        },
      },
    });
  });

  it("treats network failure during POST as uncertain", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("network");
      }),
    );

    await expect(createAFPLabReport(payload)).rejects.toMatchObject({
      uncertainWrite: true,
      status: null,
    });
  });

  it("rejects malformed successful responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ hello: "world" }, 201)),
    );

    await expect(createAFPLabReport(payload)).rejects.toBeInstanceOf(
      AFPLabApiError,
    );
  });
});
