# SyncByte

SyncByte is a repository for showcasing this video streaming architecture, scaling it, and learning from it.

This repository presents the architecture for ingesting video, processing it into adaptive formats, and serving it through later for a scalable streaming pipeline.

## Architecture overview

The showcased architecture includes:

- multipart video upload for large media files
- asynchronous transcoding into HLS renditions
- hot/cold storage strategy for cost and performance
- API-driven manifest and segment delivery
- edge routing through Nginx

## High-level flow

1. Client uploads video in chunks.
2. Backend validates and assembles uploaded parts.
3. Transcoding jobs generate multiple quality variants.
4. HLS manifests and segments are stored and indexed.
5. Stream endpoints serve manifests and segment access.
6. Storage jobs promote/demote content between tiers.

## Core architecture blocks

- Ingestion layer: chunked/multipart upload orchestration
- Processing layer: background job scheduling and transcoding workers
- Delivery layer: HLS manifest and segment streaming endpoints
- Storage layer: hot local storage + object storage fallback
- Edge layer: reverse proxy and routing for API and streaming traffic

## Repository layout

- `api/` — upload, processing, streaming, and storage lifecycle services
- `web/` — streaming/player-facing application layer
- `infra/` — edge, storage, and deployment topology

## Scope of this showcase

This project showcases architecture only: ingestion, transcoding, storage tiering, and HLS delivery as one coherent streaming system.
