# SentinelAPI

An AI-assisted API security monitor built with Spring Boot. It watches login and API traffic, detects common attacks such as credential stuffing, JWT replay and token tampering, revokes compromised tokens automatically, and uses an LLM to write a plain-English summary of each incident.

![SentinelAPI console overview: threat posture headline, attack-class annunciator, failed logins chart and live event tape](docs/screenshots/overview.png)

> **Status: in progress.** The auth service and the React console are built and tested. The console runs on sample data until the gateway, analyzer and AI layer are built.

## Architecture

```
 client ──► Spring Cloud Gateway ──► protected APIs
   │              │  validates JWTs (JWKS), checks Redis denylist
   │              └─► Kafka: request events
   │
   └──► auth-service ──► PostgreSQL (users)
            │  issues RS256 JWTs with a unique jti
            └─► Kafka: auth events (login success / failure)

 Kafka ──► analyzer ──► detection rules ──► PostgreSQL (incidents)
                │                     └──► Redis denylist (revoke token / block IP)
                └──► Spring AI + Ollama ──► incident summary
```

| Service | What it does | Status |
|---|---|---|
| `auth-service` | Register and log in, issue RS256 JWTs, publish auth events to Kafka, expose JWKS | Done, 7 tests passing |
| `gateway` | Validate tokens, enforce the Redis denylist, publish request events | Not started |
| `analyzer` | Detect attack patterns, store incidents, revoke tokens, LLM summaries | Not started |
| `dashboard` | React console: live attack feed, incidents with AI summaries, blocklist, JWT sign-in | Done on sample data, 8 tests passing |

## Dashboard

A React and TypeScript console for the analyst on call, designed like a cockpit instrument panel: colour is reserved for threat (red to act now, amber to watch, cyan for information), and everything else stays quiet.

- **Overview:** a one-line threat posture, an annunciator panel with one lamp per attack class, a 24-hour failed-login chart against the alert threshold, and a live event tape that collapses repeated events from one source into a single counted line.
- **Incidents:** filter by severity, status, IP or username. Open incidents carry a hazard edge in their severity colour.
- **Incident detail:** the AI brief, the facts (token IDs stay masked until you reveal them), and response actions to unblock an IP, revoke a token or resolve the incident. TanStack Query refetches everything an action touches.
- **Blocklist:** blocked IPs and revoked tokens, each with a fuse that burns down to when its Redis TTL lifts it.
- **Sign-in:** against auth-service. The token is held in memory only, never in localStorage, the header counts down its remaining life, and the session ends when it expires.

| Incident detail | Incidents |
|---|---|
| ![Incident detail with AI brief, facts and response actions](docs/screenshots/incident.png) | ![Incident list with severity filters and hazard edges](docs/screenshots/incidents.png) |
| **Blocklist** | **Sign-in** |
| ![Blocklist with TTL fuses](docs/screenshots/blocklist.png) | ![Sign-in with token details](docs/screenshots/login.png) |

<p align="center"><img src="docs/screenshots/mobile.png" alt="Overview on a phone" width="300"></p>

It runs in demo mode with sample data by default. Set `VITE_DEMO=false` to sign in against the real auth-service through the Vite dev proxy.

## Security decisions in the auth service

- **RS256 with a published JWKS**, so other services verify tokens with the public key and never hold a signing secret.
- **A unique `jti` per token**, which is what makes replay detection and per-token revocation possible.
- **The same 401 response for an unknown user and a wrong password**, and a dummy password check for unknown users, so neither the message nor the response time reveals which usernames exist.
- **BCrypt password hashing** through Spring Security's delegating encoder.
- **Kafka publishing never blocks a login.** Events are fire-and-forget with a 2-second cap if the broker is down.

## Run it locally

Requirements: Java 21, Docker Desktop, Ollama. PostgreSQL is mapped to host port 5433 so it does not clash with a locally installed PostgreSQL.

```bash
docker compose up -d
cd auth-service
./mvnw spring-boot:run
```

```bash
curl -X POST localhost:8081/auth/register -H "Content-Type: application/json" -d '{"username":"alice","password":"correct-horse-battery"}'
curl -X POST localhost:8081/auth/login -H "Content-Type: application/json" -d '{"username":"alice","password":"correct-horse-battery"}'
curl localhost:8081/auth/me -H "Authorization: Bearer <accessToken>"
```

Dashboard (Node 20 or later):

```bash
cd dashboard
npm install
npm run dev        # http://localhost:5173, demo account is prefilled
```

## Tests

```bash
cd auth-service && ./mvnw test
cd dashboard && npm test
```

## Tech stack

**Backend:** Java 21, Spring Boot 4.1, Spring Security (OAuth2 resource server, Nimbus JOSE), Spring Data JPA, PostgreSQL, Apache Kafka, Redis, Spring AI with Ollama, Docker Compose, JUnit 5, Mockito.

**Frontend:** React 19, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS, Recharts, Vitest, React Testing Library. Type: Archivo and Martian Mono.
