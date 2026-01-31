import serial
import re
import threading
from flask import Flask, jsonify, send_from_directory
import os

SERIAL_PORT = "COM7"
BAUD_RATE = 9600

# Get absolute path to frontend folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend")

app = Flask(__name__)

latest_data = {"heart": None, "resp": None}

ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)

# -------- SERIAL THREAD --------
def read_serial():
    while True:
        try:
            line = ser.readline().decode("utf-8", errors="ignore").strip()
            if line:
                print(f"Raw Serial: {line}")
        except Exception as e:
            print(f"Serial Read Error: {e}")
            continue

        hr = re.search(r"heart[_\s]*rate[:=]\s*([\d.]+)", line, re.I)
        rr = re.search(r"breath[_\s]*rate[:=]\s*([\d.]+)", line, re.I)

        if hr:
            print(f"Parsed Heart Rate: {hr.group(1)}")
            latest_data["heart"] = float(hr.group(1))
        if rr:
            print(f"Parsed Breath Rate: {rr.group(1)}")
            latest_data["resp"] = float(rr.group(1))

# -------- ROUTES --------
@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")

@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(FRONTEND_DIR, filename)

@app.route("/data")
def data():
    return jsonify(latest_data)

# -------- MAIN --------
if __name__ == "__main__":
    threading.Thread(target=read_serial, daemon=True).start()
    print("Frontend: http://localhost:5000")
    app.run(host="0.0.0.0", port=5000, debug=False, use_reloader=False)
