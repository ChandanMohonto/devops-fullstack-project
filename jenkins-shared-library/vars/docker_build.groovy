def call(String imageName, String imageTag, String dockerhubUser) {
    withCredentials([usernamePassword(credentialsId: 'dockerhub-cred',
        usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
        sh """
            echo \$DOCKER_PASS | docker login -u \$DOCKER_USER --password-stdin
            docker build -t ${dockerhubUser}/${imageName}:${imageTag} .
            docker tag ${dockerhubUser}/${imageName}:${imageTag} ${dockerhubUser}/${imageName}:latest
        """
    }
}
