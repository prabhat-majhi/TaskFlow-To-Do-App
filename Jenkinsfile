pipeline {
  agent any
  environment {
    IMAGE_NAME = 'taskflow-todo:latest'
    CONTAINER_NAME = 'taskflow-todo'
    HOST_PORT = '5000'
  }
  stages {
    
stage('Checkout') {
    steps {
        git branch: 'main',
            url: 'https://github.com/prabhat-majhi/TaskFlow-To-Do-App.git'
    }
}

    stage('Python Validation') {
      steps {
        sh '''
          python3 -m venv .venv
          . .venv/bin/activate
          pip install -r requirements-dev.txt
          python -m py_compile app.py
        '''
      }
    }
    stage('Docker Build') { steps { sh 'docker build -t $IMAGE_NAME .' } }
    stage('Deploy') {
      steps {
        sh '''
          docker rm -f $CONTAINER_NAME || true
          docker volume create taskflow-data
          docker run -d --name $CONTAINER_NAME --restart unless-stopped -p $HOST_PORT:5000 -v taskflow-data:/data $IMAGE_NAME
        '''
      }
    }
    stage('Verify') {
      steps {
        sh '''
          sleep 5
          docker ps --filter "name=$CONTAINER_NAME"
          python3 -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:$HOST_PORT/health',timeout=10).read().decode())"
        '''
      }
    }
  }
  post {
    success { echo 'TaskFlow deployed successfully!' }
    failure { echo 'Pipeline failed. Check stage logs.' }
  }
}
