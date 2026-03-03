def call(String imageName, String imageTag, String dockerhubUser) {
    withCredentials([usernamePassword(credentialsId: 'dockerhub-cred',
        usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
        sh """
            docker push ${dockerhubUser}/${imageName}:${imageTag}
            docker push ${dockerhubUser}/${imageName}:latest
            docker image prune -f
        """
    }
}
