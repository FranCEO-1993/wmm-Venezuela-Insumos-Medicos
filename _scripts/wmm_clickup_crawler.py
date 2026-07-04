
import os
import json
import requests
import re
from datetime import datetime

CLICKUP_API_TOKEN = "pk_57046489_XR59BIM7NLIXA1YC8Q29DYRFC9V5NPPT"
TEAM_ID = "45023444"
API_BASE = "https://api.clickup.com/api/v2"
STATE_FILE = "_status/clickup_crawler_state.json"
WIKIPEDIA_FILE = "WMM_Task_Wikipedia.md"
SPEC_FILE = "WMM_Task_Management_Spec.md"

HEADERS = {
    "Authorization": CLICKUP_API_TOKEN
}

def load_state():
    """Loads the crawler state from a JSON file."""
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE, 'r') as f:
            return json.load(f)
    return {"crawled_lists": []}

def save_state(state):
    """Saves the crawler state to a JSON file."""
    with open(STATE_FILE, 'w') as f:
        json.dump(state, f, indent=4)

def get_classification_rules():
    """Reads classification rules from the spec file."""
    # This is a simplified stand-in. A real implementation would parse the markdown.
    return {
        "clients": ["Elevia", "Red Social Club", "eback", "WMM"],
        "contexts": ["wmm-hub", "finance-hr", "influ-campaigns", "wmm-venezuela-rescate"],
        "domains": {
            "Frontend": ["ui", "ux", "react", "next.js", "tailwind"],
            "Backend": ["api", "database", "supabase", "server-side"],
            "DevOps": ["ci/cd", "vercel", "infra", "env"],
            "Data": ["migration", "analysis", "report"],
            "Project Management": ["plan", "doc", "task"]
        },
        "work_types": ["Feature", "Bugfix", "Refactor", "Chore", "Research"]
    }

def classify_task(task, rules):
    """Classifies a task based on its title and description."""
    name = task.get('name', '').lower()
    description = task.get('text_content', '').lower() if task.get('text_content') else ''
    content = f"{name} {description}"

    client = "WMM"
    for c in rules["clients"]:
        if c.lower() in content:
            client = c
            break

    context = "Unknown"
    for c in rules["contexts"]:
        if c.lower() in content:
            context = c
            break

    domain = "Unknown"
    for d, keywords in rules["domains"].items():
        if any(kw in content for kw in keywords):
            domain = d
            break
    
    work_type = "Unknown"
    for wt in rules["work_types"]:
        if wt.lower() in content:
            work_type = wt
            break

    return {
        "client": client,
        "context": context,
        "domain": domain,
        "work_type": work_type
    }


def get_paginated_data(url, params=None):
    """Fetches all pages of data from a ClickUp endpoint."""
    all_data = []
    page = 0
    while True:
        if params is None:
            params = {}
        params['page'] = page
        response = requests.get(url, headers=HEADERS, params=params)
        response.raise_for_status()
        data = response.json()
        
        key = next((k for k in data.keys() if k != 'last_page'), None)
        if not key or not data[key]:
            break
            
        all_data.extend(data[key])
        
        # ClickUp's 'last_page' can be unreliable, so we break if no data is returned
        if 'last_page' in data and data['last_page'] is True:
            break
            
        page += 1
    return all_data

def crawl_and_process():
    """Main function to crawl ClickUp and generate the Wikipedia entry."""
    state = load_state()
    rules = get_classification_rules()
    crawled_lists = set(state.get("crawled_lists", []))
    newly_crawled_lists = []
    
    all_tasks_by_list = {}

    spaces_url = f"{API_BASE}/team/{TEAM_ID}/space"
    spaces = get_paginated_data(spaces_url, {"archived": "false"})

    for space in spaces:
        folders_url = f"{API_BASE}/space/{space['id']}/folder"
        folders = get_paginated_data(folders_url, {"archived": "false"})
        # Also include lists directly in spaces
        space_lists_url = f"{API_BASE}/space/{space['id']}/list"
        space_lists = get_paginated_data(space_lists_url, {"archived": "false"})

        all_lists = space_lists
        for folder in folders:
            folder_lists_url = f"{API_BASE}/folder/{folder['id']}/list"
            folder_lists = get_paginated_data(folder_lists_url, {"archived": "false"})
            all_lists.extend(folder_lists)

        for lst in all_lists:
            if lst['id'] in crawled_lists:
                continue

            tasks_url = f"{API_BASE}/list/{lst['id']}/task"
            tasks = get_paginated_data(tasks_url, {"archived": "false", "include_closed": "false"})
            
            if not tasks:
                continue

            list_name = f"{space['name']} / {lst['name']}"
            all_tasks_by_list[list_name] = []
            
            for task in tasks:
                classification = classify_task(task, rules)
                formatted_task = {
                    "id": task['id'],
                    "name": task['name'],
                    "status": task['status']['status'],
                    "url": task['url'],
                    "classification": classification
                }
                all_tasks_by_list[list_name].append(formatted_task)
            
            newly_crawled_lists.append(lst['id'])

    if not all_tasks_by_list:
        print("No new tasks found.")
        return

    # Generate Markdown
    md_content = f"\\n## Last Updated: {datetime.utcnow().isoformat()}\\n"
    for list_name, tasks in all_tasks_by_list.items():
        md_content += f"\\n### {list_name}\\n\\n"
        md_content += "| Task ID | Name | Status | Client | Context | Domain | Work Type | URL |\\n"
        md_content += "|---|---|---|---|---|---|---|---|\\n"
        for task in tasks:
            c = task['classification']
            md_content += f"| {task['id']} | {task['name']} | {task['status']} | {c['client']} | {c['context']} | {c['domain']} | {c['work_type']} | [Link]({task['url']}) |\\n"
    
    # Append to Wikipedia file
    with open(WIKIPEDIA_FILE, 'a') as f:
        f.write(md_content)

    # Update state
    state["crawled_lists"].extend(newly_crawled_lists)
    save_state(state)
    
    print(f"Crawled {len(newly_crawled_lists)} new lists and added {sum(len(t) for t in all_tasks_by_list.values())} tasks to the Wikipedia.")


if __name__ == "__main__":
    crawl_and_process()
