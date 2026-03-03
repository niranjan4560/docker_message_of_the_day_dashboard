from flask import Flask, jsonify
from flask_cors import CORS
from datetime import datetime
import platform

app = Flask(__name__)
CORS(app)

MESSAGES = [
    "Welcome to the Dockerized Cloud Dashboard",
    "Containers make deployment consistent",
    "Docker simplifies cloud-native applications",
    "Microservices start with clean APIs",
    "Cloud computing enables scalability",
    "Automation is the key to DevOps",
    "Build once, run anywhere with Docker"
]

counter = 0

@app.route("/api")
def dashboard():
    global counter
    counter += 1

    today = datetime.now().date()
    index = today.toordinal() % len(MESSAGES)

    return jsonify({
        "message": MESSAGES[index],
        "time": datetime.now().strftime("%H:%M:%S"),
        "date": today.strftime("%d %B %Y"),
        "service": "Flask Backend API",
        "runtime": platform.system(),
        "calls": counter,
        "status": "Running"
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
