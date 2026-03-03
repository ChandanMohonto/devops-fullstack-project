@Library('Shared') _

pipeline {
    agent any   // Use: agent {label 'Node'} if you have a separate Jenkins agent

    environment {
        SONAR_HOME    = tool "Sonar"
        DOCKERHUB_USER = "YOUR_DOCKERHUB_USERNAME"   // ← change this
    }

    parameters {
        string(name: 'FRONTEND_DOCKER_TAG', defaultValue: '', description: 'Frontend image tag')
        string(name: 'BACKEND_DOCKER_TAG',  defaultValue: '', description: 'Backend image tag')
    }

    stages {

        stage("Validate Parameters") {
            steps {
                script {
                    if (!params.FRONTEND_DOCKER_TAG?.trim() || !params.BACKEND_DOCKER_TAG?.trim()) {
                        error("Both FRONTEND_DOCKER_TAG and BACKEND_DOCKER_TAG must be provided.")
                    }
                }
            }
        }

        stage("Workspace Cleanup") {
            steps {
                cleanWs()
            }
        }

        stage("Git: Code Checkout") {
            steps {
                script {
                    code_checkout("https://github.com/YOUR_ORG/shopflow.git", "main")
                }
            }
        }

        stage("Trivy: Filesystem Scan") {
            steps {
                script {
                    trivy_scan()
                }
            }
        }

        stage("OWASP: Dependency Check") {
            steps {
                script {
                    owasp_dependency()
                }
            }
        }

        stage("SonarQube: Code Analysis") {
            steps {
                script {
                    sonarqube_analysis("Sonar", "shopflow", "shopflow")
                }
            }
        }

        stage("SonarQube: Quality Gate") {
            steps {
                script {
                    sonarqube_code_quality()
                }
            }
        }

        stage("Update Environment Variables") {
            parallel {
                stage("Backend ENV") {
                    steps {
                        dir("Automations") {
                            sh "bash updatebackendnew.sh"
                        }
                    }
                }
                stage("Frontend ENV") {
                    steps {
                        dir("Automations") {
                            sh "bash updatefrontendnew.sh"
                        }
                    }
                }
            }
        }

        stage("Docker: Build Images") {
            parallel {
                stage("Build Backend") {
                    steps {
                        dir('backend') {
                            script {
                                docker_build("shopflow-backend", "${params.BACKEND_DOCKER_TAG}", "${DOCKERHUB_USER}")
                            }
                        }
                    }
                }
                stage("Build Frontend") {
                    steps {
                        dir('frontend') {
                            script {
                                docker_build("shopflow-frontend", "${params.FRONTEND_DOCKER_TAG}", "${DOCKERHUB_USER}")
                            }
                        }
                    }
                }
            }
        }

        stage("Docker: Push to DockerHub") {
            steps {
                script {
                    docker_push("shopflow-backend",  "${params.BACKEND_DOCKER_TAG}",  "${DOCKERHUB_USER}")
                    docker_push("shopflow-frontend", "${params.FRONTEND_DOCKER_TAG}", "${DOCKERHUB_USER}")
                }
            }
        }
    }

    post {
        success {
            archiveArtifacts artifacts: '*.xml,*.txt', followSymlinks: false
            build job: "shopflow-CD",
                parameters: [
                    string(name: 'FRONTEND_DOCKER_TAG', value: "${params.FRONTEND_DOCKER_TAG}"),
                    string(name: 'BACKEND_DOCKER_TAG',  value: "${params.BACKEND_DOCKER_TAG}")
                ],
                wait: false
        }
        failure {
            emailext attachLog: true,
                subject: "❌ [ShopFlow CI] Build #${env.BUILD_NUMBER} FAILED",
                body: """
                    <html><body>
                    <h2 style="color:red;">Build Failed!</h2>
                    <p><b>Job:</b> ${env.JOB_NAME}</p>
                    <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
                    <p><a href="${env.BUILD_URL}console">View Console</a></p>
                    </body></html>
                """,
                to: 'YOUR_EMAIL@gmail.com',
                mimeType: 'text/html'
        }
    }
}
