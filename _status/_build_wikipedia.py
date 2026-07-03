import json
import os
from datetime import datetime, timezone
from collections import Counter, defaultdict

base = "A:\\LOCAL_APP_DEVELOPMENT_DESKTOP\\wmm-venezuela-rescate"

# ========================
# LOAD ALL SOURCE DATA
# ========================

# 1. Load task data
with open(os.path.join(base, "clickup_tasks.json"), 'r') as f:
    clickup_tasks = json.load(f).get('tasks', [])
with open(os.path.join(base, "tasks.json"), 'r') as f:
    tasks_extra = json.load(f).get('tasks', [])

# Deduplicate
all_tasks_raw = clickup_tasks + tasks_extra
seen = set()
all_tasks = []
for t in all_tasks_raw:
    if t['id'] not in seen:
        seen.add(t['id'])
        all_tasks.append(t)

# 2. Load structure data
with open(os.path.join(base, "space_folders.json"), 'r') as f:
    space_data = json.load(f)
with open(os.path.join(base, "folder_data.json"), 'r') as f:
    folder_data = json.load(f)
with open(os.path.join(base, "space_lists.json"), 'r') as f:
    lists_data = json.load(f)

# ========================
# CLASSIFICATION HELPERS
# ========================

def resolve_custom_field(task, field_name):
    for cf in task.get('custom_fields', []):
        if cf.get('name', '') == field_name:
            val = cf.get('value')
            opts = cf.get('type_config', {}).get('options', [])
            if isinstance(val, list):
                names = [o.get('name', '?') for o in opts if o.get('id') in val]
                return ', '.join(names) if names else str(val)
            elif isinstance(val, int):
                for o in opts:
                    if o.get('orderindex') == val:
                        return o.get('name', '?')
                return None
            return val if val is not None else None
    return None

def classify_client(task):
    client_raw = resolve_custom_field(task, 'CLIENT')
    if client_raw and client_raw not in ('None', 'No Client Specific', 'Multiple Clients'):
        return client_raw
    # Fallback: infer from list/folder name
    lst = task.get('list', {})
    if isinstance(lst, dict):
        list_name = lst.get('name', '')
        fld = task.get('folder', {})
        folder_name = fld.get('name', '') if isinstance(fld, dict) else ''
        combined = (list_name + ' ' + folder_name).lower()
        if 'madchuck' in combined: return 'MadChuck'
        if 'elevia' in combined or 'elivia' in combined: return 'Elevia'
        if 'eback' in combined: return 'Eback'
        if 'strong tower' in combined: return 'Strong Tower Pool'
        if 'ashley' in combined: return 'Ashley Stambouli'
        if 'summer' in combined: return 'Summer'
        if 'totalscape' in combined: return 'TotalScapeDesigns'
        if 'hablame' in combined: return 'Hablanme Gringo'
        if 'bravo' in combined: return 'Bravo'
        if 'fran escala' in combined: return 'Fran Escala'
        if 'vicky' in combined: return 'Vicky Project'
        if 'skool' in combined: return 'SKOOL Project'
        if 'world construction' in combined: return 'World Construction & Design'
        if 'globofran' in combined: return 'GloboFran'
        if 'academy' in combined or 'afba' in combined: return 'AcademyFBA'
    return 'WMM (Internal)'

def classify_context(task, client):
    client_lower = client.lower() if client else ''
    if any(x in client_lower for x in ['eback']):
        return 'eback*'
    if any(x in client_lower for x in ['elevia', 'elivia']):
        return 'elivia*'
    if any(x in client_lower for x in ['redso', 'red social club']):
        return 'redsoclub*'
    name = (task.get('name', '') + ' ').lower()
    if 'api' in name or 'supabase' in name or 'database' in name or 'migration' in name:
        return 'wmm-hub'
    if 'influencer' in name or 'campaign' in name:
        return 'influ-campaigns'
    if 'ghl' in name or 'automation' in name:
        return 'ghl-automations'
    return 'wmm-hub'

def classify_domain(task):
    name = (task.get('name', '') + ' ').lower()
    campaign_type = resolve_custom_field(task, 'Campaign Task Type')
    
    if campaign_type:
        ct = campaign_type.lower()
        if 'coding' in ct or 'bug' in ct or 'feat' in ct:
            if 'app' in ct or 'firebase' in ct or 'back' in ct or 'api' in ct:
                return 'Backend'
            return 'Frontend'
        if 'design' in ct or 'ui' in ct or 'ux' in ct or 'creative' in ct:
            return 'Frontend'
        if 'data' in ct or 'database' in ct or 'report' in ct or 'analysis' in ct:
            return 'Data'
        if 'automation' in ct or 'ghl' in ct or 'devops' in ct or 'infra' in ct or 'setup' in ct:
            return 'DevOps'
        if 'research' in ct:
            return 'Project Management'
    
    if any(x in name for x in ['bug', 'fix', 'error', 'broken', 'video', 'grabacion']):
        return 'Frontend'
    if any(x in name for x in ['ghl', 'automation', 'connection', 'gtm', 'tracking']):
        return 'DevOps'
    if any(x in name for x in ['database', 'api', 'backend', 'migration', 'server']):
        return 'Backend'
    if any(x in name for x in ['landing', 'creative', 'creativ', 'design']):
        return 'Frontend'
    if any(x in name for x in ['analysis', 'research', 'scoping']):
        return 'Project Management'
    if any(x in name for x in ['onboarding', 'meeting', 'training', 'billing']):
        return 'Project Management'
    return 'Project Management'

def classify_work_type(task):
    name = (task.get('name', '') + ' ').lower()
    campaign_type = resolve_custom_field(task, 'Campaign Task Type')
    
    if campaign_type:
        ct = campaign_type.lower()
        if 'feat' in ct or 'create' in ct or 'new' in ct or 'implementation' in ct:
            return 'Feature'
        if 'bug' in ct or 'fix' in ct or 'error' in ct:
            return 'Bugfix'
        if 'refactor' in ct or 'optimization' in ct or 'optimiz' in ct:
            return 'Refactor'
        if 'research' in ct or 'analysis' in ct or 'investig' in ct:
            return 'Research'
    
    if any(x in name for x in ['bug', 'error', 'issue']):
        return 'Bugfix'
    if any(x in name for x in ['creacion', 'create', 'setup', 'new', 'implementation', 'activacion', 'creativo']):
        return 'Feature'
    if any(x in name for x in ['analysis', 'research', 'review', 'analys']):
        return 'Research'
    if any(x in name for x in ['meeting', 'training', 'onboarding']):
        return 'Chore'
    if any(x in name for x in ['optimizacion', 'optimiz', 'optimisation']):
        return 'Refactor'
    return 'Feature'

def get_list_name(task):
    lst = task.get('list', {})
    return lst.get('name', 'Unknown List') if isinstance(lst, dict) else str(lst)

def get_folder_name(task):
    fld = task.get('folder', {})
    return fld.get('name', 'Unknown Folder') if isinstance(fld, dict) else str(fld)

def get_status_type(task):
    return task.get('status', {}).get('status', 'unknown')

# ========================
# BUILD HIERARCHICAL DATA
# ========================

# Group by: Space > Folder > List > Client > Tasks
org = defaultdict(lambda: defaultdict(lambda: defaultdict(lambda: defaultdict(list))))

for t in all_tasks:
    space = t.get('space', {}).get('name', 'Unknown Space') if isinstance(t.get('space'), dict) else 'Unknown Space'
    folder = get_folder_name(t)
    lst = get_list_name(t)
    client = classify_client(t)
    org[space][folder][lst][client].append(t)

# ========================
# GENERATE MARKDOWN
# ========================

now_utc = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')

lines = []
lines.append(f"# WMM Task Wikipedia")
lines.append(f"")
lines.append(f"**Last Updated:** {now_utc}")
lines.append(f"**Total Tasks:** {len(all_tasks)}")
lines.append(f"**Source:** ClickUp Workspace (cached data)")
lines.append(f"")
lines.append(f"---")
lines.append(f"")

# --- Section: Structure Overview ---
lines.append(f"## Workspace Structure Overview")
lines.append(f"")
lines.append(f"### Space: Clients Lists")
lines.append(f"")
for folder in sorted(folder_data.get('folders', []), key=lambda x: (not x.get('hidden', True), x.get('name', ''))):
    fname = folder.get('name', '?')
    hidden = folder.get('hidden', False)
    space_name = folder.get('space', {}).get('name', '?')
    if hidden:
        continue
    if space_name != 'Clients Lists':
        continue
    lines.append(f"#### Folder: {fname}")
    for lst in folder.get('lists', []):
        lname = lst.get('name', '?')
        tcount = lst.get('task_count', 0)
        lines.append(f"- **List:** `{lname}` — {tcount} task{'' if tcount == 1 else 's'}")
    lines.append(f"")

lines.append(f"### Additional Lists (WMM - Weekly Work)")
lines.append(f"")
for lst in lists_data.get('lists', []):
    lname = lst.get('name', '?')
    tcount = lst.get('task_count', 0)
    fld = lst.get('folder', {})
    fld_name = fld.get('name', '?') if isinstance(fld, dict) else '?'
    sp = lst.get('space', {})
    sp_name = sp.get('name', '?') if isinstance(sp, dict) else '?'
    lines.append(f"- **List:** `{lname}` ({tcount} tasks) — in {sp_name} > {fld_name}")
lines.append(f"")

lines.append(f"---")
lines.append(f"")

# --- Section: All Tasks, Classified ---
lines.append(f"## Task Inventory (Classified)")
lines.append(f"")

# Summary
client_counts = Counter(classify_client(t) for t in all_tasks)
domain_counts = Counter(classify_domain(t) for t in all_tasks)
work_counts = Counter(classify_work_type(t) for t in all_tasks)
status_counts = Counter(get_status_type(t) for t in all_tasks)

lines.append(f"**Classification Summary:**")
lines.append(f"")
lines.append(f"| Dimension | Counts |")
lines.append(f"|---|---|")
lines.append(f"| **Clients** | {', '.join(f'{k} ({v})' for k, v in sorted(client_counts.items()))} |")
lines.append(f"| **Domains** | {', '.join(f'{k} ({v})' for k, v in sorted(domain_counts.items()))} |")
lines.append(f"| **Work Types** | {', '.join(f'{k} ({v})' for k, v in sorted(work_counts.items()))} |")
lines.append(f"| **Statuses** | {', '.join(f'{k} ({v})' for k, v in sorted(status_counts.items()))} |")
lines.append(f"")

lines.append(f"---")
lines.append(f"")

# Group by space > folder > list > client
for space_name in sorted(org.keys()):
    lines.append(f"## Space: {space_name}")
    lines.append(f"")
    folders = org[space_name]
    for folder_name in sorted(folders.keys()):
        lines.append(f"### Folder: {folder_name}")
        lines.append(f"")
        lists = folders[folder_name]
        for list_name in sorted(lists.keys()):
            lines.append(f"#### List: {list_name}")
            lines.append(f"")
            clients = lists[list_name]
            for client_name in sorted(clients.keys()):
                tasks = clients[client_name]
                if client_name != 'WMM (Internal)':
                    lines.append(f"**Client: {client_name}** — {len(tasks)} task{'' if len(tasks) == 1 else 's'}")
                    lines.append(f"")
                
                for t in sorted(tasks, key=lambda x: x.get('name', '')):
                    name = t.get('name', 'No Title')
                    desc = t.get('text_content', '') or t.get('description', '') or '*No description provided*'
                    status = get_status_type(t)
                    domain = classify_domain(t)
                    work_type = classify_work_type(t)
                    context = classify_context(t, client_name)
                    campaign_type = resolve_custom_field(t, 'Campaign Task Type') or '—'
                    departments = resolve_custom_field(t, 'Departments') or '—'
                    channel = resolve_custom_field(t, 'Campaign Channel') or '—'
                    priority = t.get('priority', {})
                    priority_str = priority.get('priority', '—') if isinstance(priority, dict) else '—'
                    deadline = t.get('due_date', '—')
                    deadline_str = deadline if deadline else '—'
                    created = t.get('date_created', '')
                    if created and created != '—':
                        from datetime import datetime as dt
                        created_dt = dt.fromtimestamp(int(created) / 1000, tz=timezone.utc)
                        created_str = created_dt.strftime('%Y-%m-%d')
                    else:
                        created_str = '—'
                    
                    lines.append(f"##### {name}")
                    lines.append(f"")
                    lines.append(f"| Field | Value |")
                    lines.append(f"|---|---|")
                    lines.append(f"| **ID** | `{t.get('id', '?')}` |")
                    lines.append(f"| **Status** | `{status}` |")
                    lines.append(f"| **Priority** | {priority_str} |")
                    lines.append(f"| **Client** | `{client_name}` |")
                    lines.append(f"| **Context** | `{context}` |")
                    lines.append(f"| **Domain** | `{domain}` |")
                    lines.append(f"| **Work Type** | `{work_type}` |")
                    lines.append(f"| **Campaign Task Type** | {campaign_type} |")
                    lines.append(f"| **Departments** | {departments} |")
                    lines.append(f"| **Campaign Channel** | {channel} |")
                    lines.append(f"| **Created** | {created_str} |")
                    lines.append(f"| **Due Date** | {deadline_str} |")
                    lines.append(f"")
                    # Description - clean up
                    desc_clean = desc.replace('\\n', '\n').replace('\n\n', '\n\n> ')
                    if desc_clean != '*No description provided*':
                        lines.append(f"> {desc_clean}")
                        lines.append(f"")
                
                if client_name == 'WMM (Internal)':
                    lines.append(f"*(No specific client assigned)*")
                    lines.append(f"")

lines.append(f"---")
lines.append(f"")

# --- Section: Uncrawled Lists ---
lines.append(f"## Lists Not Yet Crawled")
lines.append(f"")
lines.append(f"The following lists exist in the workspace but have no task data fetched yet:")
lines.append(f"")

# Determine which lists we have data for
crawled_list_ids = set()
for t in all_tasks:
    lst = t.get('list', {})
    if isinstance(lst, dict) and lst.get('id'):
        crawled_list_ids.add(lst['id'])

all_list_ids = set()
for lst in lists_data.get('lists', []):
    all_list_ids.add(lst['id'])
for fld in folder_data.get('folders', []):
    for lst in fld.get('lists', []):
        all_list_ids.add(lst['id'])

uncrawled = all_list_ids - crawled_list_ids

for lst in lists_data.get('lists', []):
    if lst['id'] in uncrawled:
        fld = lst.get('folder', {})
        sp = lst.get('space', {})
        lines.append(f"- **{lst.get('name', '?')}** [{lst['id']}] ({lst.get('task_count', '?')} tasks) — {sp.get('name', '?')} > {fld.get('name', '?')}")

for fld in folder_data.get('folders', []):
    for lst in fld.get('lists', []):
        if lst['id'] in uncrawled:
            # Check if already listed above
            if any(str(lst['id']) in l for l in lines[-20:] if l.startswith('- **')):
                continue
            lines.append(f"- **{lst.get('name', '?')}** [{lst['id']}] ({lst.get('task_count', 0)} tasks) — {fld.get('name', '?')}")

if not uncrawled:
    lines.append("*All lists have been crawled.*")

lines.append(f"")
lines.append(f"---")
lines.append(f"")

# --- Section: Data Quality Notes ---
lines.append(f"## Data Quality Notes")
lines.append(f"")
# Check how many tasks have CLIENT field set
tasks_with_client = sum(1 for t in all_tasks if resolve_custom_field(t, 'CLIENT'))
lines.append(f"- {len(all_tasks) - tasks_with_client}/{len(all_tasks)} tasks are missing the CLIENT custom field (classified heuristically)")
lines.append(f"- {len(all_tasks) - sum(1 for t in all_tasks if resolve_custom_field(t, 'Campaign Task Type'))}/{len(all_tasks)} tasks are missing the Campaign Task Type field")
lines.append(f"- All {len(all_tasks)} tasks are in `backlog` status (no tasks have been progressed)")
lines.append(f"- API token `pk_57046489_XR59BIM7NLIXA1YC8Q29DYRFC9V5NPPT` returns \"Token Invalid\" — needs regeneration")
lines.append(f"- Estimated uncrawled tasks: {sum(lst.get('task_count', 0) or 0 for lst in lists_data.get('lists', []) if lst['id'] in uncrawled) + sum(lst.get('task_count', 0) for fld in folder_data.get('folders', []) for lst in fld.get('lists', []) if lst['id'] in uncrawled)} across {len(uncrawled)} lists")

output = '\n'.join(lines)

# Write the Wikipedia
out_path = os.path.join(base, "WMM_Task_Wikipedia.md")
with open(out_path, 'w') as f:
    f.write(output)

print(f"Written {len(lines)} lines to {out_path}")
print(f"Total tasks indexed: {len(all_tasks)}")
print(f"Uncrawled lists: {len(uncrawled)}")
