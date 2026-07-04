import json
from collections import Counter

all_tasks = []

# 1. clickup_tasks.json
data = json.load(open('clickup_tasks.json', 'r', encoding='utf-8'))
tasks_billing = data['tasks']
all_tasks.extend(tasks_billing)
print(f'clickup_tasks.json: {len(tasks_billing)} tasks')

# 2. tasks.json
raw = open('tasks.json', 'r', encoding='utf-8', errors='replace').read()
depth = 0; start = None; segments = []
for i, ch in enumerate(raw):
    if ch == '{':
        if depth == 0: start = i
        depth += 1
    elif ch == '}':
        depth -= 1
        if depth == 0 and start is not None:
            seg = raw[start:i+1]
            segments.append(seg)
            start = None
before = len(all_tasks)
for seg in segments:
    try:
        obj = json.loads(seg)
        if 'tasks' in obj:
            all_tasks.extend(obj['tasks'])
    except: pass
print(f'tasks.json: {len(all_tasks) - before} new tasks')

# 3. folders.json - check structure
raw = open('folders.json', 'r', encoding='utf-8', errors='replace').read()
data = json.loads(raw)
folders = data.get('folders', [])
print(f'folders.json: {len(folders)} folder entries')
tasks_found = False
for f in folders:
    nm = f.get('name', '?')
    for lst in f.get('lists', []):
        if 'tasks' in lst:
            tasks_found = True
            ts = lst['tasks']
            all_tasks.extend(ts)
            print(f'  tasks found in folder {nm}, list {lst.get("name","?")}: {len(ts)} tasks')
if not tasks_found:
    print('  No inline task data in folders.json')

# 4. space_folders.json
raw = open('space_folders.json', 'r', encoding='utf-8', errors='replace').read()
try:
    data = json.loads(raw)
    if isinstance(data, dict) and 'folders' in data:
        folders = data['folders']
        print(f'space_folders.json: {len(folders)} folder entries')
        for f in folders:
            for lst in f.get('lists', []):
                if 'tasks' in lst:
                    all_tasks.extend(lst['tasks'])
                    print(f'  tasks in list {lst.get("name","?")}')
    elif isinstance(data, list):
        print(f'space_folders.json: list of {len(data)}')
except: pass

# Deduplicate by id
seen = set()
unique = []
for t in all_tasks:
    tid = t['id']
    if tid not in seen:
        seen.add(tid)
        unique.append(t)

print(f'\nTotal unique tasks: {len(unique)}')

# Group by list name
list_counter = Counter()
for t in unique:
    lst = t.get('list', {})
    list_name = lst.get('name', 'Unknown') if isinstance(lst, dict) else 'Unknown'
    list_counter[list_name] += 1

print('\nTasks per list:')
for lst_name, cnt in list_counter.most_common(30):
    print(f'  {lst_name}: {cnt} tasks')

# Show ALL tasks with their list and folder
print('\n=== All Tasks ===')
for t in unique:
    lst = t.get('list', {})
    lst_name = lst.get('name', 'Unknown') if isinstance(lst, dict) else 'Unknown'
    fld = t.get('folder', {})
    fld_name = fld.get('name', 'No folder') if isinstance(fld, dict) else 'No folder'
    st = t['status']
    status = st['status'] if isinstance(st, dict) else st
    desc = t.get('description', '')
    name = t['name']
    print(f'ID={t["id"]} | LIST={lst_name} | FOLDER={fld_name} | STATUS={status} | {name[:80]}')
    if desc.strip():
        print(f'  DESC: {desc[:200]}')
    # Show custom fields
    cfields = t.get('custom_fields', [])
    for cf in cfields:
        nm = cf.get('name', '')
        val = cf.get('value', '')
        print(f'  CF: {nm}={str(val)[:50]}')
