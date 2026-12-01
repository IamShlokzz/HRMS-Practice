// PulseX HRMS - Playwright login tests on a Windows Jenkins agent.
// Required plugins: Pipeline, Git, Credentials Binding, JUnit, HTML Publisher.
// Required credential: 'hrms-login' (Username with password) = HRMS email + password.

pipeline {
    agent any

    options {
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        disableConcurrentBuilds()
    }

    environment {
        CI = 'true'
        PW_TEST_HTML_REPORT_OPEN = 'never'
        // Keep browsers in the workspace so they survive between builds
        // and do not depend on the Jenkins service account's profile folder.
        PLAYWRIGHT_BROWSERS_PATH = "${WORKSPACE}\\.playwright-browsers"
        PLAYWRIGHT_JUNIT_OUTPUT_FILE = 'test-results\\junit.xml'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Check Node.js and npm') {
            steps {
                bat 'node -v'
                bat 'npm -v'
            }
        }

        stage('Install dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Install Playwright Chromium') {
            steps {
                bat 'npx playwright install chromium'
            }
        }

        stage('Run login tests') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'hrms-login',
                    usernameVariable: 'HRMS_EMAIL',
                    passwordVariable: 'HRMS_PASSWORD'
                )]) {
                    bat 'npx playwright test tests/e2e/login.spec.js --project=chromium --reporter=line,html,junit'
                }
            }
        }
    }

    post {
        always {
            junit testResults: 'test-results/junit.xml',
                  allowEmptyResults: true,
                  skipMarkingBuildUnstable: true

            publishHTML(target: [
                reportName           : 'Playwright Report',
                reportDir            : 'playwright-report',
                reportFiles          : 'index.html',
                keepAll              : true,
                alwaysLinkToLastBuild: true,
                allowMissing         : true
            ])

            archiveArtifacts artifacts: 'playwright-report/**, test-results/**',
                             allowEmptyArchive: true
        }
        success {
            echo 'Build status: SUCCESS - all login tests passed.'
        }
        failure {
            echo 'Build status: FAILURE - check the Playwright Report and archived screenshots/traces.'
        }
    }
}
