# Module 13 — Chat and Generative UI

## Entry gate

- CR-12-16 is completed with commit evidence.
- External prerequisite: Agent Trujillo mobile chat/session/message NDJSON channel, presenters, Eve tools, safety gates, and widget schemas.
- Prior native, isolation, privacy, clinical, and accessibility foundations pass.

## Exit gate

Child-pinned conversations stream and resume without duplicate effects, and only versioned allowlisted widgets render safe mobile UI. Missing provider, platform, clinical, security, or commerce evidence blocks completion.

## Dependency graph

The initial execution graph is intentionally sequential: each leaf depends on the immediately preceding leaf and blocks the next. This conservative baseline prevents route, barrel, provider, fixture, copy, dependency, and native-configuration collisions. The root may add parallel groups only through an amendment that proves disjoint paths and public interfaces.

## Approved future parallel groups

None in the initial executable graph. Fresh Luna workers execute one atomic leaf at a time until a root-approved amendment proves safe concurrency.

## Work-unit index

| ID | Outcome | Kind | Execution | Depends on |
|---|---|---|---|---|
| [CR-13-01](01-chat-contracts.md) | Define conversation, message, part, and stream contracts | transport-contract | sequential | CR-08-20, CR-09-19, CR-10-23, CR-11-15, CR-12-16 |
| [CR-13-02](02-conversation-state.md) | Implement conversation list and detail state | flow | sequential | CR-13-01 |
| [CR-13-03](03-conversation-list-screen.md) | Build the conversation list screen | screen | sequential | CR-13-02 |
| [CR-13-04](04-conversation-empty-state.md) | Build the new-conversation empty state | screen | sequential | CR-13-03 |
| [CR-13-05](05-conversation-search.md) | Implement conversation search and pagination | flow | sequential | CR-13-04 |
| [CR-13-06](06-conversation-actions-sheet.md) | Build the conversation actions sheet | screen | sequential | CR-13-05 |
| [CR-13-07](07-rename-conversation.md) | Implement conversation rename | flow | sequential | CR-13-06 |
| [CR-13-08](08-pin-conversation.md) | Implement pin and unpin actions | flow | sequential | CR-13-07 |
| [CR-13-09](09-archive-conversation.md) | Implement archive and unarchive actions | flow | sequential | CR-13-08 |
| [CR-13-10](10-delete-conversation.md) | Implement conversation deletion confirmation | flow | sequential | CR-13-09 |
| [CR-13-11](11-create-chat-session.md) | Implement conversation creation with first message | transport-contract | sequential | CR-13-10 |
| [CR-13-12](12-conversation-screen.md) | Build the conversation screen | screen | sequential | CR-13-11 |
| [CR-13-13](13-message-list.md) | Build the accessible message list | component | sequential | CR-13-12 |
| [CR-13-14](14-message-bubble.md) | Build guardian and assistant message bubbles | component | sequential | CR-13-13 |
| [CR-13-15](15-chat-composer.md) | Build the chat composer | component | sequential | CR-13-14 |
| [CR-13-16](16-chat-image-attachment.md) | Implement private chat image attachments | flow | sequential | CR-13-15 |
| [CR-13-17](17-send-message.md) | Implement idempotent message sending | transport-contract | sequential | CR-13-16 |
| [CR-13-18](18-chat-stream-adapter.md) | Implement ordered NDJSON chat streaming | transport-contract | sequential | CR-13-17 |
| [CR-13-19](19-stream-resume.md) | Implement stream reconnect and resume | flow | sequential | CR-13-18 |
| [CR-13-20](20-stream-cancel.md) | Implement chat stream cancellation | flow | sequential | CR-13-19 |
| [CR-13-21](21-chat-persistence-sync.md) | Implement persisted-message reconciliation | flow | sequential | CR-13-20 |
| [CR-13-22](22-chat-child-switch.md) | Implement chat behavior on active-child switch | flow | sequential | CR-13-21 |
| [CR-13-23](23-widget-registry.md) | Implement the versioned Generative UI registry | generative-widget | sequential | CR-13-22 |
| [CR-13-24](24-growth-summary-widget.md) | Build the growth_summary widget | generative-widget | sequential | CR-13-23 |
| [CR-13-25](25-vaccination-status-widget.md) | Build the vaccination_status widget | generative-widget | sequential | CR-13-24 |
| [CR-13-26](26-medication-preview-widget.md) | Build the medication_schedule_preview widget | generative-widget | sequential | CR-13-25 |
| [CR-13-27](27-development-prompt-widget.md) | Build the development_observation_prompt widget | generative-widget | sequential | CR-13-26 |
| [CR-13-28](28-nutrition-guidance-widget.md) | Build the nutrition_guidance widget | generative-widget | sequential | CR-13-27 |
| [CR-13-29](29-guardian-confirmation-widget.md) | Build the guardian_confirmation widget | generative-widget | sequential | CR-13-28 |
| [CR-13-30](30-professional-recommendation-widget.md) | Build the professional_recommendation widget | generative-widget | sequential | CR-13-29 |
| [CR-13-31](31-emergency-recommendation-widget.md) | Build the emergency_recommendation widget | generative-widget | sequential | CR-13-30 |
| [CR-13-32](32-source-list-widget.md) | Build the source_list widget | generative-widget | sequential | CR-13-31 |
| [CR-13-33](33-unknown-widget-fallback.md) | Implement unknown and malformed widget fallback | generative-widget | sequential | CR-13-32 |
| [CR-13-34](34-chat-safety-boundary.md) | Implement persistent guidance, abstention, and emergency interruption UX | clinical-surface | sequential | CR-13-33 |
| [CR-13-35](35-chat-integration-tests.md) | Prove streaming, tools, widgets, and isolation | task | sequential | CR-13-34 |
| [CR-13-36](36-chat-gate.md) | Close the chat and Generative UI gate | release-gate | sequential | CR-13-35 |

## Module verification

Run all feature, screen, widget, provider, E2E, adversarial, privacy, security, clinical, accessibility, performance, npm verify, dependency/asset, and declared iOS/Android development-build gates. No publication or submission command belongs here.

## Handoff

Completion unblocks CR-14-01, CR-15-01.
