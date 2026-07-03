import json

# Load clickup_tasks.json
with open("A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate\\clickup_tasks.json", 'r') as f:
    data = json.load(f)

tasks = data.get('tasks', [])

# Show all custom field names
seen_field_names = set()
for t in tasks:
    for cf in t.get('custom_fields', []):
        name = cf.get('name', '?')
        seen_field_names.add(name)
        
        # Show only CLIENT and Campaign Task Type
        if name in ('CLIENT', 'Campaign Task Type'):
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
            t_name = t.get('name', '?')
            print(f'{t_name:40s} | {name:25s} = {resolved}')

print(f"\n\nAll custom field names: {sorted(seen_field_names)}")
print(f"Total tasks: {len(tasks)}")

# Status distribution
from collections import Counter
statuses = Counter()
for t in tasks:
    statuses[t.get('status', {}).get('status', '?')] += 1
print(f"\nStatus distribution: {dict(statuses)}")
