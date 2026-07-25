# gat-pipeline

> A multi-cloud-ready CI/CD demonstration: every pull request spins up its own **live preview environment** on AWS, and the pipeline talks back to **Trello** so the board always reflects reality.

Push a branch, open a PR, and within a couple of minutes you get a real, browsable URL for that exact change — served from **S3 behind CloudFront**, routed by a **CloudFront Function** to a per-PR subdomain. Merge the PR and it lands on `master` through a protected, PR-only workflow. No servers to babysit, no long-lived AWS keys anywhere.

---

## What this demonstrates

This repo is a working reference for the parts of a deployment pipeline that are genuinely non-trivial:

- **Ephemeral preview environments, one per pull request** — reviewers see the change *running*, not just the diff.
- **Subdomain routing at the edge** — a CloudFront Function maps `pr-<n>.<domain>` to the right prefix in S3, so previews don't collide.
- **Keyless AWS auth** — GitHub Actions authenticates to AWS via **OIDC**, assuming an IAM role at runtime. There are **no static access keys** stored anywhere in this repo or its secrets.
- **A pipeline that closes the loop with the tracker** — the workflow reads the Trello card tied to the branch and comments the preview URL back onto it, so the board is always current.
- **An enforced, PR-only trunk** — `master` is protected: no direct pushes, no force-pushes, no deletions. Every change goes through a pull request, including from the owner.

---

## Architecture

```mermaid
flowchart LR
    A[Trello card<br/>Gat-7 Say hello to CICD] --> B[Branch<br/>7-gat-7-hello-cicd]
    B --> C[Open Pull Request]
    C --> D[GitHub Actions<br/>PR preview workflow]
    D -->|OIDC assume-role| E[AWS IAM Role]
    E --> F[Upload build to S3<br/>prefix: pr-7/]
    F --> G[CloudFront + CloudFront Function<br/>routes pr-7.domain -> pr-7/]
    G --> H[Live preview URL]
    D -->|Trello API| I[Comment preview URL<br/>back on the card]
    C -->|Merge| J[master<br/>protected, PR-only]
```

---

## The workflow convention

The pipeline ties a Trello card, a branch, and a preview environment together through a shared identifier (`GAT-<n>`). Following the convention is what makes the automation line up.

**1. Create a Trello card.** Title it `Gat-<number> <Title>`.

> Example: `Gat-7 Say hello to CICD`

**2. Branch off `master`**, leading with the card's number so the branch maps back to the card:

```
<number>-gat-<number>-<short-description>
```

The pipeline reads two things from the branch name: the **leading number** (the card number) and the **`gat-<number>` code** (the ticket). By convention both equal the Trello card's number.

> Example: `7-gat-7-hello-cicd`

```bash
git checkout master
git pull
git checkout -b 7-gat-7-hello-cicd
```

**3. Push the branch and open a Pull Request.** Direct pushes to `master` are blocked by branch protection — this is intentional. Changes reach `master` **only** by merging a PR:

```bash
git push origin 7-gat-7-hello-cicd
# then open the PR on GitHub
```

Opening the PR triggers the preview workflow: it builds the site, assumes the AWS role via OIDC, uploads to a PR-scoped S3 prefix, invalidates CloudFront, and comments the live preview URL back on the matching Trello card.

**4. Merge the PR.** The change lands on `master` through the reviewed, protected path.

---

## Required secrets

Configure these under **Settings → Secrets and variables → Actions → Repository secrets**. They are the pipeline's inputs; the README documents *what* each one is, not how to build your AWS/Trello setup — see the linked docs for that.

| Secret | What it is | Where to get it |
|---|---|---|
| `AWS_ROLE_ARN` | ARN of the IAM role that GitHub Actions **assumes via OIDC** to deploy. This is the keyless-auth mechanism — no access keys are stored. | [Configuring OpenID Connect in AWS](https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services) |
| `CLOUDFRONT_DISTRIBUTION_ID` | ID of the CloudFront distribution serving the previews. Used to issue invalidations so updated content is served fresh. | CloudFront console → your distribution → **General** tab |
| `TRELLO_API_KEY` | API key authenticating calls to the Trello REST API. | [Trello Power-Ups admin → API key](https://trello.com/power-ups/admin) |
| `TRELLO_TOKEN` | Token authorizing the API key to read the board and comment on cards. | Generated from the same Trello API key page |
| `TRELLO_BOARD_ID` | Identifies which board the pipeline reads cards from and comments on. | Open the board and append `.json` to the URL, or use the [Trello API](https://developer.atlassian.com/cloud/trello/rest/) |

> **On the auth model:** `AWS_ROLE_ARN` is an ARN, not a credential — the actual authorization happens at runtime when GitHub Actions presents an OIDC token and AWS grants a short-lived session. That's deliberate: **there are no long-lived AWS access keys in this project.**

---

## Tech stack

- **CI/CD:** GitHub Actions (OIDC federation, PR-triggered workflows)
- **AWS:** S3 (static hosting/object storage), CloudFront + CloudFront Functions (edge routing), IAM (OIDC role), Route 53 (DNS)
- **Integrations:** Trello REST API
- **Governance:** GitHub branch protection (ruleset) — PR-only `master`, no force-push, no deletion

---

## Branch protection

`master` is protected by a ruleset with an empty bypass list, so the rules apply to everyone including the owner:

- Require a pull request before merging
- Block force pushes
- Restrict deletions

Every change — including changes to this README — goes through a pull request.
