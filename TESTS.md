# Tests

## Automated Test Suite

All tests are written with Vitest and located in the `tests/` directory.

### Audit Engine Tests (`tests/audit.test.ts`)

| Test | What It Covers | Assertion |
|------|---------------|-----------|
| Plan overkill detection | Flags Business plans for teams under 3 people | `recommendations` contains a downgrade action with savings > 0 |
| Alternative suggestions | Suggests Copilot Pro for solo developers on Cursor Pro | `alternativeToolId` equals "github-copilot" |
| Consolidation logic | Detects duplicate coding tools (Cursor + Copilot) | `action` equals "consolidate" with positive savings |
| Annual savings calculation | Verifies math: monthly × 12 | `totalAnnualSavings` equals `totalMonthlySavings × 12` |
| Empty input handling | Gracefully handles empty tool list | Does not throw error |
| No manufactured savings | Does not create false savings for optimal plans | `totalMonthlySavings` is ≥ 0 (not negative or inflated) |

### Running Tests

```bash
# Run all tests once
npm test

# Run in watch mode
npm run test:watch

# Run with coverage report
npm run test:coverage

# Run specific test file
npx vitest run tests/audit.test.ts
```

### CI Integration

Tests run automatically on every push to `main` via GitHub Actions. See `.github/workflows/ci.yml`.
