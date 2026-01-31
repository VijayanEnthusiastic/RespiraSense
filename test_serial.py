import serial

PORT = "COM7"  # CHANGE THIS
BAUD = 115200

ser = serial.Serial(PORT, BAUD, timeout=1)
print("CONNECTED TO", PORT)

while True:
    print(ser.readline())
