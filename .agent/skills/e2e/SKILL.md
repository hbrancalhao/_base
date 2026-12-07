---
name: e2e
description: Test a named user flow in a real browser, gathering console, network, screenshot, and responsive evidence. Use for "$e2e" requests.
---

# Browser E2E workflow

1. Invoke `e2e-tester` with the requested route or flow.
2. Confirm the local application is running; start only the services required for the flow and retain their process identifiers for cleanup.
3. Use the `chrome-devtools` MCP server and `data-testid` selectors. Capture a snapshot or screenshot before and after each key action.
4. Validate the happy path, one relevant error path, console messages, and failed network requests. Test mobile, tablet, and desktop viewports when the flow is responsive.
5. Return PASS or FAIL, steps, evidence, console/network failures, and recommendations. Stop only the processes started by this workflow.
