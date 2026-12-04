import { describe, expect, it } from "vitest";
import { isLocalTarget, matchTarget, normalizeTarget } from "../match";

describe("matchTarget", () => {
  it("an exact host matches only itself", () => {
    expect(matchTarget("api.client-x.example", "api.client-x.example")).toBe(true);
    expect(matchTarget("API.Client-X.example", "api.client-x.example")).toBe(true);
    expect(matchTarget("www.client-x.example", "api.client-x.example")).toBe(false);
    expect(matchTarget("api.client-x.example.evil", "api.client-x.example")).toBe(false);
    expect(matchTarget("x.api.client-x.example", "api.client-x.example")).toBe(false);
  });

  it("a *.suffix pattern matches subdomains only, never a look-alike", () => {
    expect(matchTarget("a.client-x.example", "*.client-x.example")).toBe(true);
    expect(matchTarget("b.a.client-x.example", "*.client-x.example")).toBe(true);
    expect(matchTarget("client-x.example.evil", "*.client-x.example")).toBe(false);
    expect(matchTarget("evilclient-x.example", "*.client-x.example")).toBe(false);
    // scope.mjs: "*.suffix" does not cover the bare apex
    expect(matchTarget("client-x.example", "*.client-x.example")).toBe(false);
    // a suffix wildcard never covers IP addresses
    expect(matchTarget("1.2.3.4", "*.3.4")).toBe(false);
  });

  it("an IPv4 CIDR matches addresses and URLs inside it", () => {
    expect(matchTarget("10.20.3.4", "10.20.0.0/16")).toBe(true);
    expect(matchTarget("http://10.20.3.4:8080/x", "10.20.0.0/16")).toBe(true);
    expect(matchTarget("10.20.3.4:22", "10.20.0.0/16")).toBe(true);
    expect(matchTarget("10.21.3.4", "10.20.0.0/16")).toBe(false);
    expect(matchTarget("10.20.3.4", "10.20.3.4")).toBe(true);
  });

  it("a CIDR target matches only when the whole range is inside the pattern", () => {
    expect(matchTarget("10.20.5.0/24", "10.20.0.0/16")).toBe(true);
    expect(matchTarget("10.0.0.0/8", "10.20.0.0/16")).toBe(false);
  });

  it("a URL's host is extracted before matching", () => {
    expect(matchTarget("https://a.client-x.example/login?x=1", "*.client-x.example")).toBe(true);
    expect(matchTarget("https://api.client-x.example:8443/", "api.client-x.example")).toBe(true);
    expect(
      matchTarget("https://client-x.example.evil/a.client-x.example", "*.client-x.example"),
    ).toBe(false);
    expect(matchTarget("http://user@evil.example/", "evil.example")).toBe(true);
  });

  it('never matches "*" by itself (the gate decides unrestricted)', () => {
    expect(matchTarget("a.example", "*")).toBe(false);
  });

  it("never matches a target it cannot resolve", () => {
    expect(matchTarget("", "*.example")).toBe(false);
    expect(matchTarget("not a host", "not a host")).toBe(false);
    expect(matchTarget("ftp://a.client-x.example", "*.client-x.example")).toBe(false);
    expect(matchTarget("999.1.1.1", "0.0.0.0/0")).toBe(false);
    expect(matchTarget("1.2.3.4.evil.example", "0.0.0.0/8")).toBe(false);
  });
});

describe("normalizeTarget and isLocalTarget", () => {
  it("returns null for unresolvable input", () => {
    expect(normalizeTarget("intranet")).toBeNull();
    expect(normalizeTarget("a b.example")).toBeNull();
    expect(normalizeTarget("10.0.0.0/33")).toBeNull();
  });

  it("recognises loopback and bind-any addresses as local", () => {
    for (const t of [
      "localhost",
      "http://localhost:3000/x",
      "127.0.0.1",
      "127.9.9.9:80",
      "0.0.0.0",
      "http://[::1]:8080/",
      "::1",
      "[::1]",
    ]) {
      const n = normalizeTarget(t);
      expect(n, t).not.toBeNull();
      expect(isLocalTarget(n!), t).toBe(true);
    }
    for (const t of [
      "10.0.0.1",
      "a.example",
      "126.0.0.1",
      "127.0.0.0/7",
      "http://[2001:db8::1]/",
    ]) {
      const n = normalizeTarget(t);
      expect(n, t).not.toBeNull();
      expect(isLocalTarget(n!), t).toBe(false);
    }
  });
});
