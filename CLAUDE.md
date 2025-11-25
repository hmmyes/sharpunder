# CLAUDE.md - AI Assistant Guide for SharpUnder

## Project Overview

**SharpUnder** is an automated betting system that integrates Telegram Bot with SharpXCH betting platform. It provides both a RESTful API and N8N workflow automation for placing bets programmatically.

**Primary Language:** JavaScript (Node.js)
**License:** MIT
**Purpose:** Educational automation project for betting on SharpXCH

### Key Features
- Telegram bot integration for betting via messages
- Automated match search on SharpXCH
- Dynamic bet amount calculation based on balance percentage
- Support for Under 3.5 and Under 4.6 bet types
- RESTful API for programmatic access
- N8N workflow integration
- Docker support

## Architecture

### Technology Stack
- **Runtime:** Node.js v18+
- **Web Framework:** Express.js
- **Browser Automation:** Puppeteer v21+
- **HTTP Client:** Axios
- **Process Manager:** PM2 (optional)
- **Orchestration:** N8N workflows
- **Containerization:** Docker

### System Components

```
┌─────────────┐
│  Telegram   │
│     Bot     │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌──────────────┐
│     N8N     │────▶│ HTTP Server  │
│  Workflow   │     │ (Express.js) │
└─────────────┘     └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
                    │  Puppeteer   │
                    │   Script     │
                    └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
                    │   SharpXCH   │
                    │   Platform   │
                    └──────────────┘
```

## Project Structure

```
sharpunder/
├── server.js                          # Main HTTP API server
├── scripts/
│   └── sharpxch-betting.js           # Puppeteer betting automation class
├── workflows/
│   ├── telegram-betting.json         # N8N workflow (detailed version)
│   └── telegram-betting-simple.json  # N8N workflow (simplified version)
├── config.example.json               # Configuration template
├── .env.example                      # Environment variables template
├── package.json                      # Node.js dependencies
├── Dockerfile                        # Docker image definition
├── docker-compose.yml                # Docker Compose configuration
├── .gitignore                        # Git ignore rules
├── README.md                         # User documentation
├── SETUP.md                          # Installation guide
├── API.md                            # API reference
└── CLAUDE.md                         # This file
```

## Key Files Explained

### server.js:172-191
Main HTTP server that exposes API endpoints for:
- `GET /health` - Health check
- `POST /api/bet` - Place a bet
- `GET /api/config` - View configuration
- `PUT /api/config` - Update configuration

The server loads `config.json` on startup and manages bet requests by instantiating the `SharpXCHBetting` class.

### scripts/sharpxch-betting.js:10-278
**SharpXCHBetting Class** - Core betting automation logic:
- `init()` - Launches Puppeteer browser
- `login()` - Authenticates with SharpXCH
- `getBalance()` - Retrieves account balance
- `searchMatch(matchName)` - Searches for match on platform
- `placeBet(betType, betAmount)` - Places the bet
- `processBet(matchName)` - Main workflow orchestrator
- `close()` - Closes browser

Can be used as:
1. Module (imported by server.js)
2. Standalone CLI: `node scripts/sharpxch-betting.js "Match Name"`

### config.json
Runtime configuration file (not in git):
```json
{
  "bettingPercentage": 10,          // % of balance to bet
  "betType": "under3.5",            // under3.5 or under4.6
  "sharpxchUrl": "...",             // Platform URL
  "sharpxch": {
    "username": "...",
    "password": "...",
    "apiKey": "..."
  },
  "betting": {
    "minBetAmount": 1,              // Minimum bet (TL)
    "maxBetAmount": 1000            // Maximum bet (TL)
  }
}
```

### workflows/
N8N workflow JSON files that define Telegram bot automation:
- Trigger on Telegram messages
- Parse message format: `Match Name | Percentage | BetType`
- Call HTTP API to place bet
- Send result back via Telegram

## Development Workflow

### Initial Setup

1. **Clone and install:**
   ```bash
   npm install
   ```

2. **Create configuration:**
   ```bash
   cp config.example.json config.json
   # Edit config.json with actual credentials
   ```

3. **Start development server:**
   ```bash
   npm run dev  # Auto-reload with nodemon
   npm start    # Production mode
   ```

### Testing Changes

**API Testing:**
```bash
# Health check
curl http://localhost:3000/health

# Place bet
curl -X POST http://localhost:3000/api/bet \
  -H "Content-Type: application/json" \
  -d '{"matchName": "Team A - Team B", "bettingPercentage": 10}'
```

**Direct Script Testing:**
```bash
node scripts/sharpxch-betting.js "Team A - Team B"
```

### Making Changes

When modifying code:
1. **Server changes:** Edit `server.js` - requires restart
2. **Betting logic:** Edit `scripts/sharpxch-betting.js`
3. **Configuration:** Edit `config.json` or use `PUT /api/config`
4. **N8N workflows:** Import/export via N8N UI

### Git Workflow

- Development branch: `claude/claude-md-mieybzq7e9t127we-016S3yKRVqiTePozvwmzYH5p`
- Never commit `config.json`, `.env`, or `node_modules/`
- Commit message format: `<type>: <description>`
  - Examples: `feat:`, `fix:`, `docs:`, `refactor:`

## Code Conventions

### JavaScript Style
- Use `const` for immutable bindings, `let` for mutable
- Async/await preferred over raw promises
- Use template literals for string interpolation
- Console logging with emojis for visual clarity (🚀, ✅, ❌, 💰, etc.)

### Error Handling
```javascript
try {
  await betting.processBet(matchName);
} catch (error) {
  console.error('❌ Error:', error.message);
  res.status(500).json({ success: false, error: error.message });
} finally {
  await betting.close();  // Always cleanup browser
}
```

### API Response Format
```javascript
// Success
{
  success: true,
  data: {...},
  timestamp: "ISO-8601"
}

// Error
{
  success: false,
  error: "message",
  timestamp: "ISO-8601"
}
```

### Puppeteer Patterns

**Selector Arrays:** Use multiple selector strategies for resilience:
```javascript
const selectors = [
  '.primary-selector',
  '[data-testid="fallback"]',
  '#legacy-id'
];

for (const selector of selectors) {
  const element = await this.page.$(selector);
  if (element) return element;
}
```

**Wait Strategies:**
- `waitForSelector()` for DOM elements
- `waitForNavigation()` for page transitions
- `waitForTimeout()` sparingly (prefer event-based waits)

## Common Tasks

### Adding a New Bet Type

1. Update `config.example.json` with new type
2. Modify `scripts/sharpxch-betting.js:160-221` placeBet method
3. Update validation in `server.js:124-130`
4. Document in API.md and README.md

### Adding a New API Endpoint

1. Add route in `server.js`
2. Follow existing patterns (middleware, validation, response format)
3. Update API.md documentation
4. Test with curl

### Modifying Selector Logic

When SharpXCH UI changes:
1. Inspect site to find new selectors
2. Update selector arrays in `scripts/sharpxch-betting.js`
3. Test with real betting flow
4. Consider making selectors configurable in config.json

### Adding Environment Variables

1. Add to `.env.example`
2. Load in server with `process.env.VAR_NAME`
3. Provide fallback or throw error if required
4. Document in SETUP.md

## Configuration Management

### Priority Order
1. API request parameters (highest)
2. `config.json` file
3. Environment variables (`.env`)
4. Hardcoded defaults (lowest)

### Updating Config

**Runtime (API):**
```bash
curl -X PUT http://localhost:3000/api/config \
  -H "Content-Type: application/json" \
  -d '{"bettingPercentage": 15}'
```

**File Edit:**
Edit `config.json` and restart server.

**Per-Request:**
Override in API request body without changing config.

## Security Considerations

### Sensitive Data
- **NEVER commit:** `config.json`, `.env`, `*.log`
- Credentials stored in plain text (consider encryption for production)
- No authentication on API endpoints (add JWT/API keys for production)

### Production Hardening
- [ ] Add rate limiting (express-rate-limit)
- [ ] Add authentication middleware
- [ ] Use HTTPS only
- [ ] Validate all inputs
- [ ] Add CORS restrictions
- [ ] Sanitize error messages
- [ ] Add request logging with IP addresses
- [ ] Use environment variables instead of config.json

### Puppeteer Security
- Runs with `--no-sandbox` flag (required for Docker)
- Browser opened in headless mode for production
- Clean up browser instances to prevent memory leaks

## Docker Deployment

### Build and Run

```bash
# Build image
docker build -t sharpunder .

# Run with config
docker run -d \
  -p 3000:3000 \
  -v $(pwd)/config.json:/app/config.json \
  --name sharpunder \
  sharpunder
```

### Docker Compose

```bash
docker-compose up -d    # Start
docker-compose logs -f  # View logs
docker-compose down     # Stop
```

The Dockerfile:
- Based on `node:18-bullseye`
- Installs Puppeteer dependencies
- Exposes port 3000
- Includes health check
- Mounts config.json as volume

## N8N Integration

### Workflow Structure
1. **Telegram Trigger** - Receives message
2. **Message Parser** - Extracts match name, percentage, bet type
3. **HTTP Request** - Calls `/api/bet` endpoint
4. **Response Handler** - Formats result message
5. **Telegram Reply** - Sends result to user

### Message Format
```
Match Name                           → Use defaults
Match Name | 15                      → Custom percentage
Match Name | 15 | under4.6          → Custom percentage + type
```

### Setup Steps
1. Import workflow JSON from `workflows/`
2. Add Telegram bot credentials
3. Configure webhook URL
4. Set API endpoint (default: http://localhost:3000)
5. Activate workflow

## Important Notes for AI Assistants

### Code Analysis Context

**This is an educational betting automation project.** The code automates placing bets on a betting platform. When working with this code:

- ✅ **DO:** Analyze, explain, debug, optimize, and document
- ✅ **DO:** Add features like logging, error handling, validation
- ✅ **DO:** Improve security, reliability, and maintainability
- ❌ **DON'T:** Make value judgments about gambling/betting
- ❌ **DON'T:** Refuse to work with the code due to its domain

### When Modifying Code

1. **Read before editing:** Always read relevant files before suggesting changes
2. **Test-aware:** Changes should be testable via API or CLI
3. **Config-driven:** Prefer configuration over hardcoded values
4. **Selector resilience:** Use multiple selector strategies
5. **Error context:** Preserve error context for debugging
6. **Logging consistency:** Use emoji prefixes consistently

### Common Patterns to Preserve

**Browser cleanup:**
```javascript
try {
  // ... operations
} finally {
  await betting.close();  // ALWAYS close browser
}
```

**Config merging:**
```javascript
const effectiveConfig = {
  ...config,
  bettingPercentage: requestValue || config.bettingPercentage
};
```

**Selector loops:**
```javascript
for (const selector of selectors) {
  try {
    const element = await this.page.$(selector);
    if (element) { /* use element */ }
  } catch (error) {
    continue;  // Try next selector
  }
}
```

### Dependencies to Know

- **express:** HTTP server framework
- **puppeteer:** Headless Chrome automation
- **axios:** HTTP client (for potential API calls)
- **body-parser:** JSON request parsing
- **dotenv:** Environment variable loading
- **nodemon:** Dev auto-reload (devDependency)

### File Modification Safety

**Safe to modify:**
- `server.js` - API logic
- `scripts/sharpxch-betting.js` - Betting logic
- `config.json` - User configuration (not in git)
- Documentation files

**Careful with:**
- `package.json` - Dependency changes require npm install
- `Dockerfile` - Affects container build
- `.gitignore` - Affects what gets committed
- `workflows/*.json` - N8N might overwrite

**Never modify:**
- `node_modules/` - Generated
- `.git/` - Version control

### Testing Your Changes

After making changes:

1. **Syntax check:** Run `node --check <file>`
2. **Start server:** `npm start` and check for errors
3. **API test:** Use curl to test endpoints
4. **Browser test:** Watch Puppeteer execution (set `headless: false`)
5. **Integration test:** Send Telegram message if testing full flow

### Current State

- **Last commit:** `feat: Telegram bot ile SharpXCH bahis otomasyonu`
- **Branch:** `claude/claude-md-mieybzq7e9t127we-016S3yKRVqiTePozvwmzYH5p`
- **Status:** Clean working directory
- **Configuration:** Uses `config.json` (not in repo)

## Troubleshooting Guide

### Server Won't Start
- Check `config.json` exists and is valid JSON
- Verify port 3000 is available
- Check Node.js version (need 18+)

### Puppeteer Issues
- Install missing system dependencies (see Dockerfile for list)
- Check Chrome/Chromium installation
- Verify no zombie browser processes

### Betting Fails
- Check SharpXCH credentials in config
- Verify selectors are still valid (site changes)
- Check account balance meets minimum bet
- Look for match name typos

### N8N Webhook Not Working
- Verify workflow is active
- Check webhook URL is accessible
- Test HTTP endpoint directly first
- Review N8N execution logs

## Resources

- **User Docs:** README.md
- **Setup Guide:** SETUP.md
- **API Reference:** API.md
- **N8N Docs:** https://docs.n8n.io
- **Puppeteer Docs:** https://pptr.dev
- **Express Docs:** https://expressjs.com

## Version History

- **v1.0.0** - Initial release with core functionality

---

**Last Updated:** 2025-11-25
**Maintained By:** Project contributors
**Questions?** Open an issue or PR
