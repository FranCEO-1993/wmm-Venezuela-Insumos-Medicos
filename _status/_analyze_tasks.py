import json
import sys
from collections import Counter

# Load both files
files = {
    "clickup_tasks.json": "A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate\\clickup_tasks.json",
    "tasks.json": "A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate\\tasks.json"
}

combined = []
seen_ids = set()

for src_name, path in files.items():
    with open(path, 'r') as f:
        data = json.load(f)
    tasks = data.get('tasks', [])
    print(f"{src_name}: {len(tasks)} tasks", file=sys.stderr)
    for t in tasks:
        if t['id'] not in seen_ids:
            seen_ids.add(t['id'])
            t['_source'] = src_name
            combined.append(t)

print(f"Combined unique: {len(combined)}", file=sys.stderr)

# Print all as table
header = f"{'Task Name':40s} | {'Status':12s} | {'Client':20s} | {'List':30s} | {'Folder':20s} | {'Source'}"
print(header)
print('-' * len(header))
for t in combined:
    n = t.get('name', '?')
    s = t.get('status', {}).get('status', '?')
    lst = t.get('list', {})
    list_name = lst.get('name', '?') if isinstance(lst, dict) else str(lst)
    fld = t.get('folder', {})
    folder_name = fld.get('name', '?') if isinstance(fld, dict) else str(fld)
    
    client_val = 'N/A'
    for cf in t.get('custom_fields', []):
        if cf.get('name') == 'CLIENT':
            opts = cf.get('type_config', {}).get('options', [])
            val = cf.get('value')
            if isinstance(val, list):
                names = [o.get('name', '?') for o in opts if o.get('id') in val]
                client_val = ','.join(names) if names else str(val)
            elif isinstance(val, int):
                for o in opts:
                    if o.get('orderindex') == val:
                        client_val = o.get('name', '?')
                        break
            break
    
    src = t.get('_source', '?')
    print(f'{n[:39]:40s} | {s:12s} | {client_val[:19]:20s} | {list_name[:29]:30s} | {folder_name[:19]:20s} | {src}')

# Also dump list/folder/space structure
print("\n\n=== STRUCTURE ===", file=sys.stderr)
spaces = {}
for t in combined:
    sp = t.get('space', {})
    if isinstance(sp, dict):
        sp_name = sp.get('name', '?')
        sp_id = str(sp.get('id', '?'))
    else:
        sp_name, sp_id = '?', '?'
    
    fld = t.get('folder', {})
    if isinstance(fld, dict):
        fld_name = fld.get('name', '?')
    else:
        fld_name = '?'
    
    lst = t.get('list', {})
    if isinstance(lst, dict):
        list_name = lst.get('name', '?')
        list_id = str(lst.get('id', '?'))
    else:
        list_name, list_id = '?', '?'
    
    key = (sp_name, sp_id, fld_name, list_name, list_id)
    spaces[key] = spaces.get(key, 0) + 1

print("\nStructure (Space > Folder > List):", file=sys.stderr)
for (sp_name, sp_id, fld_name, list_name, list_id), count in sorted(spaces.items()):
    print(f"  Space: {sp_name:20s} > Folder: {fld_name:20s} > List: {list_name:30s} [{list_id}] = {count} tasks", file=sys.stderr)
