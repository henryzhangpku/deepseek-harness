# Agent Note: DeepSeek model listing from a configured endpoint

Status: implemented

English | [中文](2026-12-16-deepseek-endpoint-model-listing.zh.md)

## Problem

The `deepseek-official` route served the DeepSeek `/models` listing only while the catalog was built in and the Messages origin was the official API. A deployment that placed a gateway in front of DeepSeek, such as a spend-gating proxy, kept the catalog bundled with the build and lost listed models and their badges. The [archived official-listing decision](../../archived/architecture/2026-10-22-deepseek-official-model-listing.md) owns the default rules and why the route does not follow every endpoint blindly.

## Decision

`llm-deepseek-api-key` adds the volatile `modelListing` config field with values `official` and `endpoint`. With the built-in catalog, `official` follows `GET https://api.deepseek.com/models` only when the Messages origin is the official API; `endpoint` follows `GET {origin}/models` for the configured base URL, including `$DEEPSEEK_BASE_URL`, so a gateway can supply the listing. The listing request still resolves the route's API key through `ctx.deepseekAuth`, which releases it only to the configured origin, and the shared DeepSeek listing decoder hides entries without Anthropic Messages capabilities. A customized `models` catalog still stops listing requests, and the existing volatile-update listener still invalidates the cache when the route starts or stops following a listing.

## Alternatives considered

**Follow the listing on every configured endpoint by default.** A gateway that publishes another `/models` schema offers no usable entries and receives an extra request with the key. The opt-in keeps the default behavior and adds the extra request only where configured.

**Bypass the gateway so the route keeps the official origin.** That restores the listing but drops the gateway's spend limit and other policy for every model request. The endpoint listing leaves the Messages path unchanged.

**Configure the model list and badges manually.** A static `models` list stops following new models, and the model catalog has no badge field. The endpoint listing keeps the published list, refresh, and badge metadata in one source.

## Consequences

- A gateway that serves the DeepSeek `/models` schema now keeps the API-key route's listed models, badges, and refresh behavior without changing the Messages endpoint.
- The default `official` behavior and the no-listing behavior for customized catalogs are unchanged.
- A deployment that selects `endpoint` requires the gateway to publish the DeepSeek listing schema; entries missing Anthropic Messages capabilities remain hidden.
