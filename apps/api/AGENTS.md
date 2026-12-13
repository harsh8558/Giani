# apps/api (NestJS)

- One folder per business area under `src/modules/` for the controller, service and module. Import DTOs from `packages/validators`.
- Put API tests in `test/` with descriptive names such as `login.test.ts` and `permissions.test.ts`.
- Every controller route needs `@Requires('<capability>')` and outlet scoping. No exceptions.
- Business logic goes in services, never controllers. State machines (e.g. orders) go in a dedicated `*.machine.ts` with a transition table and tests for every legal and illegal transition.
- Wrap multi-step writes (sale + stock movements + invoice) in one DB transaction.
- Use the shared money/GST helpers from `packages/utils`.
- Background work goes in `src/jobs/` as BullMQ processors, and must be idempotent.
- Return typed error codes, not free-text messages, for business-rule failures.
