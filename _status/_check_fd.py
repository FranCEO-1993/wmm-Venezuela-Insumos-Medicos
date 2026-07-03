import json

path = "A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate\\folder_data.json"
with open(path, 'r') as f:
    raw = f.read()
print(f"File size: {len(raw)} bytes")
print(f"First 100 chars: {raw[:100]}")

data = json.loads(raw)
if isinstance(data, list):
    print(f"Type: list, length={len(data)}")
elif isinstance(data, dict):
    print(f"Type: dict, keys={list(data.keys())}")
else:
    print(f"Type: {type(data)}")
