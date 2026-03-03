def call(String sonarTool, String projectKey, String projectName) {
    def scannerHome = tool sonarTool
    withSonarQubeEnv('Sonar') {
        sh """
            ${scannerHome}/bin/sonar-scanner \
                -Dsonar.projectKey=${projectKey} \
                -Dsonar.projectName=${projectName} \
                -Dsonar.sources=backend/src,frontend/src \
                -Dsonar.exclusions=**/node_modules/**,**/dist/**,**/*.test.*
        """
    }
}
