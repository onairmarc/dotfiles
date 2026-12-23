---
name: file-operations
description: Canonical file operation rules shared across all skills. Read this file at the start of any skill that performs file operations.
---

# File Operation Rules

Follow any higher-priority runtime tool requirements.

- Use `read` for file contents and `grep` or `glob` for discovery.
- Use `edit` or `apply_patch` for targeted edits to existing files; use `write` for new files.
- Use CLI tools such as `sed`, `awk`, or scripts for the same deterministic transformation across multiple files, or for generated content. Inspect the
  affected files and resulting diff. Do not use them for a one-off targeted edit; use `edit` or `apply_patch` instead.
- Use native copy or move commands only for file organization. For content changes, use the editing rules above.
- Use `rm` only under the deletion rules below and after user confirmation.

Keep every file-editing tool call small and focused. Large patch preparation and large patch calls can take too long, trigger timeouts, and interfere with
`todotracker` enforcement. A timeout in this situation is not a permission or harness block.

A focused patch may contain up to five independently reviewable edits for the same task. After a timeout or required `todotracker` update, do not retry the
same large operation. Break it into smaller, progressive edits, complete one focused change per tool call, and continue from the updated file state.

## When to Delete a File

Only delete a file when a refactor calls for it — for example, when the file has become functionally empty and no longer serves a purpose. In that case,
deletion is mandatory: delete the file rather than leaving a comment explaining why it is now empty and was not removed. Do not delete files for any other
reason without explicit user direction.
