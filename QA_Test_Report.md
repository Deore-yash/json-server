# JSON Server - QA Testing Report

## Repository

- Upstream: https://github.com/typicode/json-server
- QA branch: `qa-test-report`

## Test Environment

- OS: Ubuntu
- Node.js: v26.13.0
- npm: v12.2.2

## Automated API Coverage

`src/api.integration.test.ts` adds HTTP-level tests using the repository's built-in Node test runner and an isolated in-memory database. The suite verifies:

- GET filtering and related-resource embedding
- POST creation, response status, and generated IDs
- PUT replacement and PATCH partial updates
- DELETE removal followed by a 404 lookup
- 400 validation responses for invalid request bodies

## Verification Results

| Command                                         | Result                                                                                       |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `npm test`                                      | Passed: 133 tests, 0 failures, 0 skipped (331 ms)                                            |
| `npx oxfmt --check src/api.integration.test.ts` | Passed                                                                                       |
| `npm run typecheck`                             | Passed                                                                                       |
| `npm run lint`                                  | Passed: 0 warnings, 0 errors                                                                 |
| `npm run fmt:check`                             | Not clean: 11 pre-existing files reported formatting issues; no formatting changes were made |

## Conclusion

The automated API test suite is passing and validates core GET, POST, PUT, PATCH, DELETE, and invalid-body behavior through live HTTP requests. Type checking and linting pass. The repository-wide formatting check remains non-clean because of unrelated existing files, which were intentionally left unchanged.
