def call() {
    sh '''
        trivy fs \
            --exit-code 0 \
            --severity LOW,MEDIUM,HIGH,CRITICAL \
            --format table \
            --output trivy-fs-report.txt \
            . || true
        echo "Trivy filesystem scan complete."
        cat trivy-fs-report.txt || true
    '''
}
