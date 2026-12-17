# Agent Note: DeepSeek 模型列表按配置端点跟随

Status: implemented

[English](2026-12-16-deepseek-endpoint-model-listing.md) | 中文

## 问题

`deepseek-official` 路由只在目录为内置目录且 Messages 的 origin 为官方 API 时提供 DeepSeek `/models` 列表。在 DeepSeek 前部署网关（例如支出限制代理）的部署只能使用随构建发布的目录，因而得不到列表中的模型及其角标。[已归档的官方列表决策](../../archived/architecture/2026-10-22-deepseek-official-model-listing.md)拥有默认规则，以及该路由为何不盲目跟随所有端点的说明。

## 决策

`llm-deepseek-api-key` 新增可热更新的 `modelListing` 配置字段，取值为 `official` 与 `endpoint`。使用内置目录时，`official` 只在 Messages 的 origin 为官方 API 时跟随 `GET https://api.deepseek.com/models`；`endpoint` 按所配置基础 URL（包括 `$DEEPSEEK_BASE_URL`）的 origin 跟随 `GET {origin}/models`，因此网关可以提供列表。列表请求仍通过 `ctx.deepseekAuth` 解析该路由的 API key，该服务只对配置的 origin 释放密钥；共享的 DeepSeek 列表解码器会隐藏缺少 Anthropic Messages 能力的条目。自定义的 `models` 目录仍会停止请求列表；路由开始或停止跟随列表时，现有的可热更新配置监听器仍会使缓存失效。

## 曾考虑的替代方案

**默认在所有配置端点上跟随列表。** 发布其他 `/models` 格式的网关不会提供可用条目，还会收到一次额外请求并携带密钥。改为显式启用的方式保留默认行为，只在配置启用时才发出额外请求。

**绕过网关，让路由继续使用官方 origin。** 这可恢复列表，但每次模型请求都会失去网关的支出限制和其他策略。端点列表不改变 Messages 路径。

**手工配置模型列表和角标。** 静态 `models` 列表会停止跟随新模型，而且模型目录没有角标字段。端点列表让发布的列表、刷新和角标元数据保持在同一来源。

## 后果

- 提供 DeepSeek `/models` 格式的网关现在可以保留 API key 路由的列表模型、角标和刷新行为，而无需改动 Messages 端点。
- 默认的 `official` 行为以及自定义目录不请求列表的行为保持不变。
- 选择 `endpoint` 的部署要求该网关按 DeepSeek 列表格式发布数据；缺少 Anthropic Messages 能力的条目仍会被隐藏。
