# 🛒 ShopFlow — Full Stack MERN DevOps Project

A production-grade e-commerce app demonstrating a complete DevOps pipeline from code commit to Kubernetes deployment on AWS EKS.

---

## 🛠️ Tech Stack

| Category        | Technology                                      |
|-----------------|-------------------------------------------------|
| Frontend        | React 19, Vite, MUI (Material UI), Axios        |
| Backend         | Node.js (ESM), Express, Mongoose                |
| Database        | MongoDB                                         |
| Container       | Docker (multi-stage builds)                     |
| Registry        | DockerHub                                       |
| CI              | Jenkins + Shared Library                        |
| CD              | ArgoCD (GitOps)                                 |
| Code Quality    | SonarQube                                       |
| Security        | OWASP Dependency Check, Trivy                   |
| Orchestration   | AWS EKS (Kubernetes)                            |
| Monitoring      | Prometheus + Grafana (via Helm)                 |

---

## 📁 Project Structure

```
shopflow/
├── backend/                         # Node.js Express API (ESM)
│   ├── config/db.mjs                # MongoDB connection
│   ├── config/utils.mjs             # Env variables
│   ├── controllers/                 # Business logic
│   ├── middleware/auth.mjs          # JWT auth middleware
│   ├── models/                      # Mongoose schemas
│   ├── routes/                      # Express routes
│   ├── server.mjs                   # Entry point
│   ├── .env.docker                  # Docker env (updated by CI)
│   └── Dockerfile                   # Multi-stage build
│
├── frontend/                        # React 19 + Vite SPA
│   ├── src/
│   │   ├── App.jsx                  # Router + Theme
│   │   ├── context/AuthContext.jsx  # JWT auth state
│   │   ├── services/api.js          # Axios API layer
│   │   ├── components/Navbar.jsx    # Top navigation
│   │   └── pages/                   # Products, Cart, Checkout, Orders
│   ├── .env.docker                  # Docker env (updated by CI)
│   └── Dockerfile                   # Multi-stage build
│
├── kubernetes/                      # K8s manifests (ArgoCD watches this)
│   ├── namespace.yaml
│   ├── mongo.yaml                   # MongoDB + PVC + Service
│   ├── backend.yaml                 # Backend Deployment + NodePort Service
│   └── frontend.yaml                # Frontend Deployment + NodePort Service
│
├── Automations/                     # CI helper scripts
│   ├── updatebackendnew.sh          # Injects EC2 node IP → backend .env
│   └── updatefrontendnew.sh         # Injects EC2 node IP → frontend .env
│
├── GitOps/
│   └── Jenkinsfile                  # CD pipeline (updates K8s manifests)
│
├── jenkins-shared-library/
│   └── vars/                        # Reusable Groovy pipeline steps
│       ├── code_checkout.groovy
│       ├── trivy_scan.groovy
│       ├── owasp_dependency.groovy
│       ├── sonarqube_analysis.groovy
│       ├── sonarqube_code_quality.groovy
│       ├── docker_build.groovy
│       └── docker_push.groovy
│
|
|__ Watch-Implementation-Video       # project implementation video
|    |---see videos and image file of my project
|
├── Jenkinsfile                      # CI pipeline
├── docker-compose.yml               # Local development stack
└── db-setup.sh                      # MongoDB seed script
```

---

## 🔄 CI/CD Pipeline Flow

```
Developer pushes code to GitHub
         │
         ▼
   Jenkins CI Pipeline
   ┌─────────────────────────────────────────────┐
   │ 1. Validate Parameters (image tags)         │
   │ 2. Workspace Cleanup                        │
   │ 3. Git Checkout                             │
   │ 4. Trivy Filesystem Scan                   │
   │ 5. OWASP Dependency Check → publish report  │
   │ 6. SonarQube Code Analysis                  │
   │ 7. SonarQube Quality Gate (blocks on fail)  │
   │ 8. Update .env files with EC2 node IP       │
   │ 9. Docker Build (backend + frontend)        │
   │ 10. Docker Push → DockerHub                 │
   └──────────────┬──────────────────────────────┘
                  │ on SUCCESS triggers →
                  ▼
   Jenkins CD Pipeline (GitOps/Jenkinsfile)
   ┌─────────────────────────────────────────────┐
   │ 1. Checkout repo                            │
   │ 2. Update image tags in kubernetes/*.yaml   │
   │ 3. Git commit + push updated manifests      │
   └──────────────┬──────────────────────────────┘
                  │
                  ▼
           ArgoCD detects change
                  │
                  ▼
       Syncs to AWS EKS cluster
                  │
                  ▼
    📧 Email sent on Success or Failure
```

---

## 🚀 Step-by-Step Setup Guide

---

### STEP 1 — Launch EC2 Master Machine

1. Go to **AWS EC2 → Launch Instance**
2. **AMI**: Ubuntu 22.04 LTS
3. **Type**: `t2.large` (2 vCPU, 8 GB RAM)
4. **Storage**: 30 GB
5. **Security Group** — open these ports:

| Port Range    | Source    | Purpose               |
|---------------|-----------|-----------------------|
| 22            | 0.0.0.0/0 | SSH                   |
| 80            | 0.0.0.0/0 | HTTP                  |
| 443           | 0.0.0.0/0 | HTTPS                 |
| 8080          | 0.0.0.0/0 | Jenkins               |
| 9000          | 0.0.0.0/0 | SonarQube             |
| 3000-10000    | 0.0.0.0/0 | Registered Ports      |
| 30000-32767   | 0.0.0.0/0 | K8s NodePort Services |
| 6443          | 0.0.0.0/0 | K8s API Server        |
| 25, 465       | 0.0.0.0/0 | SMTP (email alerts)   |

6. Launch and SSH in:
```bash
ssh -i your-key.pem ubuntu@<MASTER_IP>
```

---

### STEP 2 — Install Docker on Master

```bash
sudo apt update
sudo apt-get install docker.io -y
sudo usermod -aG docker ubuntu && newgrp docker
sudo chown $USER /var/run/docker.sock
```

Verify:
```bash
docker ps
```

---

### STEP 3 — Install Jenkins on Master

```bash
# Clear old cached keys if any
sudo rm -f /etc/apt/sources.list.d/jenkins.list
sudo rm -f /usr/share/keyrings/jenkins-keyring.asc

# Install Java
sudo apt update -y
sudo apt install fontconfig openjdk-17-jre -y

# Add Jenkins repo
sudo wget -O /usr/share/keyrings/jenkins-keyring.asc \
  https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key

echo "deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc]" \
  https://pkg.jenkins.io/debian-stable binary/ | \
  sudo tee /etc/apt/sources.list.d/jenkins.list > /dev/null

sudo apt update -y
sudo apt install jenkins -y

# Start Jenkins
sudo systemctl start jenkins
sudo systemctl enable jenkins
sudo systemctl status jenkins
```

**Access Jenkins:**
- Open browser: `http://<MASTER_IP>:8080`
- Get initial password:
```bash
sudo cat /var/lib/jenkins/secrets/initialAdminPassword
```
- Install **Suggested Plugins**

---

### STEP 4 — Install Jenkins Plugins

Go to: **Jenkins → Manage Jenkins → Plugins → Available plugins**

Search and install:
- `OWASP Dependency-Check`
- `SonarQube Scanner`
- `Docker`
- `Docker Pipeline`
- `Pipeline: Stage View`
- `Blue Ocean`
- `Email Extension`

---

### STEP 5 — Install SonarQube on Master

```bash
docker run -d \
  --name sonarqube \
  -p 9000:9000 \
  -e SONAR_ES_BOOTSTRAP_CHECKS_DISABLE=true \
  sonarqube:community

docker ps  # verify it's running
```

Access at: `http://<MASTER_IP>:9000`
- Default login: `admin` / `admin`
- Change password when prompted

---

### STEP 6 — Install Trivy on Master

```bash
sudo apt update -y && sudo apt install -y wget curl apt-transport-https gnupg lsb-release

curl -fsSL https://aquasecurity.github.io/trivy-repo/deb/public.key | \
  sudo gpg --dearmor -o /usr/share/keyrings/trivy-archive-keyring.gpg

echo "deb [signed-by=/usr/share/keyrings/trivy-archive-keyring.gpg] \
  https://aquasecurity.github.io/trivy-repo/deb $(lsb_release -sc) main" | \
  sudo tee /etc/apt/sources.list.d/trivy.list > /dev/null

sudo apt update -y
sudo apt install -y trivy
trivy --version
```

---

### STEP 7 — Configure AWS CLI and IAM on Master

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
sudo apt install unzip -y
unzip awscliv2.zip
sudo ./aws/install
aws --version

# Configure
aws configure
# Enter: Access Key ID, Secret Access Key, Region (us-west-2), Output format (json)
```

**Create IAM Role for EC2:**
1. AWS Console → IAM → Roles → Create Role
2. AWS Service → EC2 → Next
3. Attach: `AdministratorAccess`
4. Name: `shopflow-ec2-role` → Create

**Attach Role to Master EC2:**
- EC2 → Select Master instance → Actions → Security → Modify IAM Role → Select `shopflow-ec2-role`

---

### STEP 8 — Create EKS Cluster

#### Install kubectl:
```bash
curl -o kubectl https://amazon-eks.s3.us-west-2.amazonaws.com/1.19.6/2021-01-05/bin/linux/amd64/kubectl
chmod +x ./kubectl
sudo mv ./kubectl /usr/local/bin
kubectl version --short --client
```

#### Install eksctl:
```bash
curl --silent --location \
  "https://github.com/weaveworks/eksctl/releases/latest/download/eksctl_$(uname -s)_amd64.tar.gz" \
  | tar xz -C /tmp
sudo mv /tmp/eksctl /usr/local/bin
eksctl version
```

#### Create the cluster (~15-20 min):
```bash
eksctl create cluster \
  --name=shopflow \
  --region=us-west-2 \
  --version=1.30 \
  --without-nodegroup
```

#### Associate OIDC Provider:
```bash
eksctl utils associate-iam-oidc-provider \
  --region us-west-2 \
  --cluster shopflow \
  --approve
```

#### Create an SSH keypair in AWS:
- EC2 → Key Pairs → Create Key Pair → name: `eks-nodegroup-key`

#### Create Node Group (~15-20 min):
```bash
# 2 nodes (recommended for production)
eksctl create nodegroup \
  --cluster=shopflow \
  --region=us-west-2 \
  --name=shopflow-nodes \
  --node-type=t2.large \
  --nodes=2 \
  --nodes-min=2 \
  --nodes-max=2 \
  --node-volume-size=29 \
  --ssh-access \
  --ssh-public-key=eks-nodegroup-key

# OR 1 node (cheaper for learning)
eksctl create nodegroup \
  --cluster=shopflow \
  --region=us-west-2 \
  --name=shopflow-nodes \
  --node-type=t2.large \
  --nodes=1 \
  --nodes-min=1 \
  --nodes-max=1 \
  --node-volume-size=29 \
  --ssh-access \
  --ssh-public-key=eks-nodegroup-key
```

Verify:
```bash
kubectl get nodes
# You should see 1 or 2 nodes in Ready state
```

---

### STEP 9 — Install ArgoCD

```bash
# Create namespace
kubectl create namespace argocd

# Apply ArgoCD manifests
kubectl apply -n argocd \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# Wait for all pods to be Running
watch kubectl get pods -n argocd

# Install ArgoCD CLI
sudo curl --silent --location -o /usr/local/bin/argocd \
  https://github.com/argoproj/argo-cd/releases/download/v2.4.7/argocd-linux-amd64
sudo chmod +x /usr/local/bin/argocd

# Check services
kubectl get svc -n argocd

# Change argocd-server from ClusterIP to NodePort
kubectl patch svc argocd-server -n argocd -p '{"spec": {"type": "NodePort"}}'
kubectl get svc -n argocd  # note the NodePort (e.g. 80:30169)
```

**Get initial ArgoCD password:**
```bash
kubectl -n argocd get secret argocd-initial-admin-secret \
  -o jsonpath="{.data.password}" | base64 -d; echo
```

**Access ArgoCD:**
- Go to AWS EC2 → find a **Worker Node** public IP
- Open: `http://<WORKER_NODE_IP>:<argocd-nodeport>` (e.g. `http://1.2.3.4:30169`)
- Login: `admin` / `<password from above>`
- Go to **User Info** → Update Password

**Open the NodePort in Worker Node's Security Group:**
- EC2 → Security Groups → find the worker node SG
- Add inbound rule: Custom TCP, port = argocd NodePort, source = 0.0.0.0/0

---

### STEP 10 — Configure ArgoCD

#### Connect GitHub Repo:
- ArgoCD UI → Settings → Repositories → Connect Repo → VIA HTTPS
- For public repo: just enter URL
- For private repo: Username = GitHub username, Password = GitHub PAT token

#### Add EKS Cluster to ArgoCD:
```bash
# Login via CLI
argocd login <WORKER_NODE_IP>:<argocd-nodeport> --username admin

# List available contexts
kubectl config get-contexts

# Add your cluster
argocd cluster add <CONTEXT_NAME> --name shopflow-eks
# Example context name: chandan@shopflow.us-west-2.eksctl.io
```

#### Create ArgoCD Application:
- ArgoCD UI → Applications → New App
- Fill in:
  - **Application Name**: shopflow
  - **Project Name**: default
  - **Sync Policy**: Automatic
  - ✅ Enable Auto-Sync, Prune Resources, Self Heal, Auto-Create Namespace
  - **SOURCE**:
    - Repo URL: `https://github.com/YOUR_ORG/shopflow.git`
    - Revision: `main`
    - Path: `kubernetes`
  - **DESTINATION**:
    - Cluster: your EKS cluster (not in-cluster)
    - Namespace: `shopflow`
- Click **Create**

---

### STEP 11 — Configure Jenkins Credentials

Go to: **Jenkins → Manage Jenkins → Credentials → Global → Add Credentials**

| Credential ID      | Kind                        | What to Store               |
|--------------------|-----------------------------|-----------------------------|
| `Github-cred`      | Username with password      | GitHub username + PAT token |
| `dockerhub-cred`   | Username with password      | DockerHub username + PAT    |
| `sonar-token`      | Secret text                 | SonarQube API token         |

**Create SonarQube Token:**
- SonarQube UI → Administration → Security → Users → Tokens → Generate

---

### STEP 12 — Configure Jenkins Tools

#### Add OWASP Dependency Check:
- Jenkins → Manage Jenkins → Tools → Dependency-Check installations
- Add → Name: `OWASP` → ✅ Install automatically → Install from GitHub.com → Save

#### Add SonarQube Scanner:
- Jenkins → Manage Jenkins → Tools → SonarQube Scanner installations
- Add → Name: `Sonar` → ✅ Install automatically → Install from Maven Central → Save

#### Configure SonarQube Server:
- Jenkins → Manage Jenkins → System → SonarQube servers
- Add → Name: `Sonar`, Server URL: `http://<MASTER_IP>:9000`
- Server auth token: select `sonar-token`

#### Create SonarQube Webhook:
- SonarQube → Administration → Configuration → Webhooks
- Create → Name: `Jenkins`, URL: `http://<MASTER_IP>:8080/sonarqube-webhook`

---

### STEP 13 — Add Jenkins Shared Library

- Jenkins → Manage Jenkins → System → Global Trusted Pipeline Libraries
- Add:
  - **Name**: `Shared`
  - **Default version**: `main`
  - **Retrieval method**: Modern SCM → Git
  - **Project Repository**: `https://github.com/YOUR_ORG/shopflow.git`
  - **Credentials**: `Github-cred`
  - **Library Path**: `jenkins-shared-library`
- Save

---

### STEP 14 — Configure Email Notifications

**Setup Gmail App Password:**
1. Google Account → Security → 2-Step Verification → App Passwords
2. Create app password for "Mail"

**Configure in Jenkins:**
- Jenkins → Manage Jenkins → System → Extended E-mail Notification
  - SMTP server: `smtp.gmail.com`
  - SMTP Port: `465`
  - Credentials: add Gmail username + App Password
  - ✅ Use SSL
- Also configure: Jenkins → System → Jenkins Location → System Admin Email: your email

---

### STEP 15 — Update Automation Scripts

Open `Automations/updatebackendnew.sh` and `Automations/updatefrontendnew.sh`:
```bash
INSTANCE_ID="YOUR_EC2_WORKER_NODE_INSTANCE_ID"
```
Replace with your actual Worker Node EC2 Instance ID (e.g. `i-0abc123def456789`).

---

### STEP 16 — Create Jenkins Pipelines

**CI Pipeline:**
1. Jenkins → New Item → Pipeline → Name: `shopflow-CI`
2. Pipeline Definition: **Pipeline script from SCM**
3. SCM: Git
4. Repository URL: `https://github.com/YOUR_ORG/shopflow.git`
5. Credentials: `Github-cred`
6. Branch: `*/main`
7. Script Path: `Jenkinsfile`
8. Save

**CD Pipeline:**
1. Jenkins → New Item → Pipeline → Name: `shopflow-CD`
2. Same SCM settings
3. Script Path: `GitOps/Jenkinsfile`
4. Save

---

### STEP 17 — Build the Pipeline

1. Go to `shopflow-CI` → Build with Parameters
2. Enter:
   - `FRONTEND_DOCKER_TAG`: `v1` (or any version string)
   - `BACKEND_DOCKER_TAG`: `v1`
3. Click **Build**

First build may take 20-30 minutes (OWASP downloads its database).

On success, the CD pipeline triggers automatically.

---

### STEP 18 — Open App Ports in Worker Node Security Group

- EC2 → Worker Node → Security Group → Edit Inbound Rules
- Add:

| Port  | Description          |
|-------|----------------------|
| 31000 | Frontend NodePort    |
| 31100 | Backend NodePort     |
| 30000-32767 | All K8s NodePorts |

**Access your app:**
- Frontend: `http://<WORKER_NODE_IP>:31000`
- Backend API: `http://<WORKER_NODE_IP>:31100`

---

### STEP 19 — Setup Prometheus & Grafana Monitoring

```bash
# Install Helm
curl -fsSL -o get_helm.sh https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3
chmod 700 get_helm.sh
./get_helm.sh

# Add repos
helm repo add stable https://charts.helm.sh/stable
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# Create namespace
kubectl create namespace prometheus

# Install kube-prometheus-stack
helm install stable prometheus-community/kube-prometheus-stack -n prometheus

# Verify
kubectl get pods -n prometheus
kubectl get svc -n prometheus
```

**Expose Prometheus (ClusterIP → NodePort):**
```bash
kubectl edit svc stable-kube-prometheus-sta-prometheus -n prometheus
# Change type: ClusterIP → NodePort
# Save and exit (:wq)
```

**Expose Grafana (ClusterIP → NodePort):**
```bash
kubectl edit svc stable-grafana -n prometheus
# Change type: ClusterIP → NodePort
# Save and exit
```

**Get Grafana URL and password:**
```bash
kubectl get svc -n prometheus         # note Grafana NodePort
kubectl get secret --namespace prometheus stable-grafana \
  -o jsonpath="{.data.admin-password}" | base64 --decode; echo
```

Access Grafana: `http://<WORKER_NODE_IP>:<grafana-nodeport>`
- Username: `admin`
- Password: from command above

Add the Worker Node ports to its Security Group too.

---

## 🧹 Cleanup (Save AWS costs!)

```bash
# Delete EKS cluster and all nodes
eksctl delete cluster --name=shopflow --region=us-west-2

# Then terminate Master EC2 from AWS console
```

---

## 🔒 What Each Tool Does in This Project

| Tool    | Role |
|---------|------|
| **GitHub** | Source of truth — stores code + K8s manifests |
| **Jenkins (CI)** | Checkout → Scan → Quality → Build → Push |
| **Trivy** | Scans all filesystem files for known CVEs before build |
| **OWASP** | Checks npm dependencies for known security vulnerabilities |
| **SonarQube** | Static code analysis — bugs, smells, coverage, quality gate |
| **Docker** | Packages backend and frontend into multi-stage images |
| **DockerHub** | Stores and serves Docker images |
| **Jenkins (CD)** | Updates K8s manifests with new image tags, pushes to Git |
| **ArgoCD** | GitOps controller — detects manifest changes, syncs to EKS |
| **EKS** | Runs backend, frontend, MongoDB as Kubernetes pods |
| **Prometheus** | Scrapes and stores Kubernetes + app metrics |
| **Grafana** | Visualizes metrics on dashboards |
| **Email** | Notifies team on build success or failure |

---

## ⚙️ Environment Variables Reference

### Backend `.env.docker`
| Variable       | Description                      |
|----------------|----------------------------------|
| `MONGODB_URI`  | MongoDB connection string        |
| `PORT`         | Backend server port (8080)       |
| `FRONTEND_URL` | CORS origin (auto-set by CI)     |
| `JWT_SECRET`   | JWT signing secret               |
| `NODE_ENV`     | `production` or `development`    |

### Frontend `.env.docker`
| Variable        | Description                      |
|-----------------|----------------------------------|
| `VITE_BASE_URL` | Backend API base URL (auto-set)  |
