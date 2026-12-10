# DEV Magic Box — Feature Roadmap

> Track all planned and completed features across every category.
> **Legend:** ✅ Shipped &nbsp;|&nbsp; 🚧 In Progress &nbsp;|&nbsp; ⬜ Planned

---

## 1. Data Formatting & Validation

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 1 | **JSON Formatter & Validator** | ✅ Shipped | Beautify, minify, live syntax-error detection with line/column, stats panel |
| 2 | **XML Formatter & Validator** | ⬜ Planned | Format + validate XML; tree-view toggle |
| 3 | **YAML ↔ JSON Converter** | ⬜ Planned | Bidirectional conversion; DevOps / config focus |
| 4 | **CSV → JSON / XML Converter** | ✅ Shipped | RFC 4180 parser; JSON Objects/Arrays/XML output; auto-delimiter detection; file drop; pretty/compact |
| 5 | **SQL Formatter** | ⬜ Planned | Restructure long SQL queries into readable statements |

---

## 2. Encoders & Decoders

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 6 | **URL Encoder / Decoder** | ⬜ Planned | %-encode special characters; debug query params |
| 7 | **Base64 Encoder / Decoder** | ⬜ Planned | Binary-in-text, CSS image embeds, auth headers |
| 8 | **JWT Debugger** | ✅ Shipped | Decode header, payload, signature; inspect claims & expiry; HMAC/RSA/ECDSA verification |
| 9 | **HTML Entity Encoder / Decoder** | ⬜ Planned | `<` ↔ `&lt;`; XSS prevention helper |
| 10 | **Hex / Binary / Decimal Converter** | ⬜ Planned | Cross-base number & string conversion |

---

## 3. Cryptography & Hashing

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 11 | **Hash Generators** (MD5, SHA-1, SHA-256, SHA-512) | ✅ Shipped | MD5 (pure JS), SHA-1/256/384/512 via SubtleCrypto; text & file input; uppercase toggle |
| 12 | **HMAC Generator** | ✅ Shipped | HMAC-MD5/SHA1/SHA256/SHA384/SHA512; text & file input; hex/HEX/base64/base64url output; key as text/hex/base64 |
| 13 | **Cipher Tools** (AES, RSA, DES) | ✅ Shipped | AES-GCM, AES-CBC (SubtleCrypto); RSA-OAEP with key pair generation; 3DES-CBC pure JS; IV embedded in output |
| 14 | **Password / Secret Generator** | ⬜ Planned | Configurable length, symbols, numbers; API keys & DB passwords |
| 15 | **UUID / GUID Generator** | ✅ Shipped | v4 / v7 / v1 / Nil; bulk up to 500; case, hyphen, brace format; 5 export formats |

---

## 4. Text & Code Utilities

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 16 | **Text Diff Checker** | ⬜ Planned | Side-by-side visual diff of text, code, or logs |
| 17 | **Regex Tester** | ⬜ Planned | Real-time match highlighting against sample text |
| 18 | **Case Converter** | ⬜ Planned | camelCase, snake_case, kebab-case, PascalCase, UPPER, lower |
| 19 | **Markdown Previewer** | ✅ Shipped | Split-screen editor with live HTML render, scroll sync, dark mode, print PDF |
| 20 | **Text Inspector** | ⬜ Planned | Line/word/char count; strip whitespace, dedupe, sort lines |

---

## 5. Web & Network Utilities

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 21 | **User-Agent Parser** | ⬜ Planned | OS, browser, engine & device detection from UA string |
| 22 | **Query String Parser** | ⬜ Planned | URL string → readable key-value table |
| 23 | **IP Lookup & Subnet Calculator** | ✅ Shipped | IPv4/IPv6, CIDR, mask, broadcast, host range, binary breakdown, subnet split |
| 24 | **HTTP Status Code Reference** | ⬜ Planned | Searchable directory of all HTTP codes with explanations |
| 25 | **Color Picker & Converter** | ⬜ Planned | HEX ↔ RGB ↔ HSL ↔ CMYK instant conversion |

---

## 6. Time & Data Generators

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 26 | **Unix Timestamp Converter** | ⬜ Planned | Human-readable dates ↔ Epoch (seconds / milliseconds) |
| 27 | **Cron Expression Parser** | ⬜ Planned | `*/15 * * * *` → "Every 15 minutes" + next run times |
| 28 | **Lorem Ipsum / Dummy Data Generator** | ⬜ Planned | Placeholder text & structured mock data (names, emails, phones) |
| 29 | **QR Code Generator** | ✅ Shipped | URLs, Wi-Fi credentials, plain text → downloadable QR image; PNG + SVG download; color presets |
| 30 | **URL Parser / Breakdown** | ⬜ Planned | Protocol, subdomain, domain, port, path, query, hash |
| 31 | **Timer & Stopwatch** | ✅ Shipped | Stopwatch with start/pause, lap splits (fastest/slowest highlighted); countdown timer with H:M:S input, presets (incl. 25-min Pomodoro), progress ring, end-of-timer alarm; Space/L/R shortcuts |

---

## Summary

| Status | Count |
|--------|-------|
| ✅ Shipped | 11 |
| 🚧 In Progress | 0 |
| ⬜ Planned | 20 |
| **Total** | **31** |

---

## Implementation Notes

- All tools follow the **split-pane pattern**: input on the left (CodeMirror), output/result on the right.
- Each tool gets its own `src/pages/<ToolName>Page.tsx`, `src/hooks/use<ToolName>.ts`, and toolbar.
- The home page tool-card grid links directly to each tool page.
- Auth, dark mode, and scroll sync are inherited from the shared layout — no per-tool wiring needed.

---

*Last updated: 2026-05-17*
