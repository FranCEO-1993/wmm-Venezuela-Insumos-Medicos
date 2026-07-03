import json

# Get all task data files in the project
import os
base = "A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate"
for f in os.listdir(base):
    if f.endswith('.json') and not f.startswith('.'):
        fp = os.path.join(base, f)
        sz = os.path.getsize(fp)
        print(f"  {f}: {sz} bytes")
