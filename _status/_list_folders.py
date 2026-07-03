import json

path = "A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate\\folder_data.json"
with open(path, 'r') as f:
    data = json.load(f)

folders = data.get('folders', [])
print(f"Total folders: {len(folders)}")
for f in folders:
    name = f.get('name', '?')
    fid = f.get('id', '?')
    sp = f.get('space', {})
    hidden = f.get('hidden', False)
    lists = f.get('lists', [])
    print(f"  Folder: {name:30s} [{fid}] | Space: {sp.get('name','?'):20s} | hidden={hidden} | lists={len(lists)}")
    for lst in lists:
        print(f"    List: {lst.get('name','?'):35s} [{lst.get('id','?')}] ({lst.get('task_count',0)} tasks)")
