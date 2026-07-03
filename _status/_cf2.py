import json

# Check tasks.json for its custom fields
path = "A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate\\tasks.json"
with open(path, 'r') as f:
    data = json.load(f)

tasks = data.get('tasks', [])
print(f"tasks.json: {len(tasks)} tasks")
for t in tasks:
    name = t.get('name', '?')
    status = t.get('status', {}).get('status', '?')
    for cf in t.get('custom_fields', []):
        cf_name = cf.get('name', '?')
        if cf_name in ('CLIENT', 'Campaign Task Type'):
            val = cf.get('value')
            opts = cf.get('type_config', {}).get('options', [])
            resolved = 'N/A'
            if isinstance(val, list):
                names = [o.get('name', '?') for o in opts if o.get('id') in val]
                resolved = ','.join(names) if names else str(val)
            elif isinstance(val, int):
                for o in opts:
                    if o.get('orderindex') == val:
                        resolved = o.get('name', '?')
                        break
            else:
                resolved = str(val) if val is not None else 'None'
            print(f'  {name:35s} | {cf_name:25s} = {resolved}')

print()
seen = set()
for t in tasks:
    for cf in t.get('custom_fields', []):
        seen.add(cf.get('name', '?'))
print(f"tasks.json custom fields: {sorted(seen)}")
