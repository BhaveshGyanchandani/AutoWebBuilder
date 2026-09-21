# DEPLOYMENT.md

# Deployment Architecture

Deployment is a separate subsystem.

# Flow
Customer -> Deploy -> API -> Deployment Job -> Validate -> Prepare repository -> Generate configuration -> Push repository -> Deployment provider -> Build -> Deploy -> Live.

# Repository
Each customer deployment may receive a dedicated repository, e.g. `your-org/abc-furniture`.

# Provider Abstraction
Use a provider interface:
```ts
interface DeploymentProvider {
  createProject(input: CreateProjectInput): Promise<Project>;
  deploy(input: DeployInput): Promise<Deployment>;
  getDeployment(id: string): Promise<DeploymentStatus>;
  deleteProject(id: string): Promise<void>;
}
```

Start with one provider and keep the abstraction provider-independent.

# Statuses
PENDING, VALIDATING, PREPARING, BUILDING, DEPLOYING, LIVE, FAILED, CANCELLED.

# Failure Handling
If deployment fails:
1. Store error.
2. Mark FAILED.
3. Display useful message.
4. Keep previous successful deployment.
5. Allow retry.

Never destroy the last successful deployment before a new one succeeds.

# Secrets
Generated repositories must never contain deployment credentials, Git tokens, DB credentials or AI API keys.

# Custom Domains
Customer enters domain -> platform creates configuration -> DNS instructions -> verification -> SSL -> active.

Domain management can be implemented after the MVP.
