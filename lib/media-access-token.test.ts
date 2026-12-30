import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getMediaTokenSecret } from "./s4-config";
import {
  createMediaAccessToken,
  nextMediaTokenExpiry,
  verifyMediaAccessToken,
} from "./media-access-token";

const PADDED = "unit-test-secret\n";

describe("media token secret", () => {
  let savedMedia: string | undefined;
  let savedS4: string | undefined;

  beforeEach(() => {
    savedMedia = process.env.MEDIA_TOKEN_SECRET;
    savedS4 = process.env.S4_SECRET_ACCESS_KEY;
  });

  afterEach(() => {
    if (savedMedia === undefined) delete process.env.MEDIA_TOKEN_SECRET;
    else process.env.MEDIA_TOKEN_SECRET = savedMedia;
    if (savedS4 === undefined) delete process.env.S4_SECRET_ACCESS_KEY;
    else process.env.S4_SECRET_ACCESS_KEY = savedS4;
  });

  it("trims a whitespace-padded MEDIA_TOKEN_SECRET", () => {
    process.env.MEDIA_TOKEN_SECRET = PADDED;
    expect(getMediaTokenSecret()).toBe("unit-test-secret");
  });

  it("trims the S4_SECRET_ACCESS_KEY fallback", () => {
    delete process.env.MEDIA_TOKEN_SECRET;
    process.env.S4_SECRET_ACCESS_KEY = PADDED;
    expect(getMediaTokenSecret()).toBe("unit-test-secret");
  });

  it("verifies a token signed through the trimmed helper even when env is padded", () => {
    // Regression: sign used the trimmed helper while the verify route read the
    // raw env, so a padded value made every freshly minted token 403.
    process.env.MEDIA_TOKEN_SECRET = PADDED;
    const payload = {
      key: "yellowsky/_web/2020.01 Venice.png",
      name: "2020.01 Venice.png",
      exp: nextMediaTokenExpiry(),
    };
    const token = createMediaAccessToken(payload, getMediaTokenSecret()!);

    expect(verifyMediaAccessToken(token, getMediaTokenSecret()!)).toEqual(payload);
    // And the raw padded value would not have matched.
    expect(verifyMediaAccessToken(token, process.env.MEDIA_TOKEN_SECRET!)).toBeNull();
  });
});
