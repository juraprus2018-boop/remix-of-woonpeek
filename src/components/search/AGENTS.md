# Natural-language search

- NaturalSearchInput shares local extraction with homepage/search; explicit constraints override AI and facets retain submitted filters, preventing broader results.
- Unresolved submitted wishes use fixed-model AI with same-origin checks, input bounds, best-effort per-worker caps and cache/deduplication; unsupported wishes stay visible, preventing invented filters and needless cost.
- NaturalSearchInput uses a stable multiline field with rotating empty-state examples paused during editing and reduced motion, so complete wishes remain readable on mobile without changing submitted text.
