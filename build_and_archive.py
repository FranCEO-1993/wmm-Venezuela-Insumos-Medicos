
import json
import os
import re
from collections import defaultdict

# --- Configuration & Constants ---

# File paths
# Using absolute paths for cron job safety
# In a real cron, this would be derived from the execution environment
# For this run, we assume the script is in the project root.
# This will be adjusted when the cron is set up.
# BASE_DIR = "A:/LOCAL_APP_DEVELOPMENT_DESKTOP/INTERNAL SYSTEMS CRAWLER CLICKUP ETC"
BASE_DIR = "." # For local execution
OUTPUT_WIKIPEDIA_PATH = os.path.join(BASE_DIR, "WMM_Task_Wikipedia.md")
STATE_FILE_PATH = os.path.join(BASE_DIR, "_status/clickup_crawler_state.json")
ARCHIVE_DIR = os.path.join(BASE_DIR, "_archived")

INPUT_FILES = {
    "clickup_tasks": os.path.join(BASE_DIR, "clickup_tasks.json"),
    "tasks": os.path.join(BASE_DIR, "tasks.json"),
    "folders": os.path.join(BASE_DIR, "folders.json"),
    "folder_data": os.path.join(BASE_DIR, "folder_data.json"),
    "space_lists": os.path.join(BASE_DIR, "space_lists.json")
}

# --- Data Loading ---

def load_json_file(path):
    """Loads a JSON file, returning None if it doesn't exist or is invalid."""
    if not os.path.exists(path):
        print(f"Warning: File not found - {path}")
        return None
    try:
        with open(path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        print(f"Error decoding JSON from {path}: {e}")
        # Attempt to read with a different encoding as a fallback
        try:
            with open(path, 'r', encoding='latin-1') as f:
                return json.load(f)
        except Exception as e2:
            print(f"Could not read {path} with fallback encoding either: {e2}")
            return None


def get_all_tasks(data_sources):
    """Merges tasks from all available task files."""
    all_tasks = []
    task_ids = set()

    for key in ["clickup_tasks", "tasks"]:
        source_data = data_sources.get(key)
        if source_data and "tasks" in source_data:
            for task in source_data["tasks"]:
                if task['id'] not in task_ids:
                    all_tasks.append(task)
                    task_ids.add(task['id'])
    return all_tasks

# --- Classification Logic (as per wmm-clickup-task-crawler skill) ---

def get_client_map(tasks):
    """Extracts the client custom field mapping from the first available task."""
    for task in tasks:
        for field in task.get("custom_fields", []):
            if field.get("name") == "CLIENT":
                options = field.get("type_config", {}).get("options", [])
                if options:
                    return {opt['orderindex']: opt['name'] for opt in options}
    return {}

def classify_client(task, client_map, folders_data):
    """5-layer client classification pipeline."""
    # Layer 1: Custom Field (CLIENT)
    for field in task.get("custom_fields", []):
        if field.get("name") == "CLIENT" and 'value' in field and field['value'] is not None:
            try:
                # Value is the orderindex
                order_index = int(field['value'])
                client = client_map.get(order_index)
                if client:
                    return client, "Custom Field"
            except (ValueError, TypeError):
                continue # Skip if value is not an integer

    # Create a list_id -> folder_name mapping
    list_to_folder = {}
    if folders_data:
        for folder in folders_data.get('folders', []):
            for lst in folder.get('lists', []):
                list_to_folder[lst['id']] = folder['name']

    # Layer 2 & 3: List Name -> Folder Name -> Client
    task_list_id = task.get("list", {}).get("id")
    if task_list_id in list_to_folder:
        folder_name = list_to_folder[task_list_id].strip()
        # Simple heuristic: folder name is the client
        if folder_name:
             # Basic name cleaning
            if "elevia" in folder_name.lower(): return "Elevia", "Folder Name"
            if "eback" in folder_name.lower(): return "Eback", "Folder Name"
            if "redso" in folder_name.lower(): return "REDSO", "Folder Name"
            if "madchuck" in folder_name.lower(): return "Madchuck", "Folder Name"
            if "wmm" in folder_name.lower() or "webmymoney" in folder_name.lower(): return "WebMyMoney", "Folder Name"
            return folder_name, "Folder Name"

    return "WMM (Internal)", "Default"


def classify_department(task):
    """Heuristic-based department classification."""
    name = task.get('name', '').lower()
    text = (task.get('text_content', '') or '').lower()
    full_text = name + " " + text

    if any(k in full_text for k in ['ads', 'campaign', 'google ads', 'meta ads']): return "ADS"
    if any(k in full_text for k in ['design', 'brand', 'logo', 'creative']): return "DES"
    if any(k in full_text for k in ['crm', 'pipeline', 'ghl', 'gohighlevel']): return "CRM"
    if any(k in full_text for k in ['content', 'copy', 'script', 'blog', 'reel']): return "CNT"
    if any(k in full_text for k in ['email', 'newsletter', 'klaviyo']): return "EML"
    if any(k in full_text for k in ['[be]', '[fe]', 'webhook', 'firebase', 'dev', 'bug']): return "DEV"
    if any(k in full_text for k in ['seo', 'analytics', 'search console']): return "SEO"
    if any(k in full_text for k in ['meeting', 'report', 'dashboard', 'sprint']): return "AM"

    return "INT"

def classify_work_type(task):
    """Heuristic-based work type classification."""
    name = task.get('name', '').lower()
    if any(k in name for k in ['bug', 'error', 'fix']): return "Bugfix"
    if any(k in name for k in ['create', 'setup', 'new', 'implementation']): return "Feature"
    if any(k in name for k in ['research', 'analysis', 'review']): return "Research"
    if any(k in name for k in ['meeting', 'training', 'onboarding', 'chore']): return "Chore"
    if any(k in name for k in ['support', 'request']): return "Support"
    return "Feature"

# --- Wikipedia Generation ---

def format_task_for_wikipedia(task, classified_data):
    """Formats a single task into a markdown block."""
    name = task.get('name', 'No Name')
    task_id = task.get('id', 'N/A')
    status = task.get('status', {}).get('status', 'N/A')
    priority = (task.get('priority') or {}).get('priority', 'N/A')
    desc = task.get('description') or task.get('text_content') or 'No description.'
    # Clean up description
    desc = desc.replace('\n', ' ').replace('|', ' ').strip()
    
    created_at = task.get('date_created')
    if created_at:
        try:
            from datetime import datetime
            created_at = datetime.fromtimestamp(int(created_at) / 1000).strftime('%Y-%m-%d')
        except:
            created_at = 'N/A'

    due_date = task.get('due_date')
    if due_date:
        try:
            from datetime import datetime
            due_date = datetime.fromtimestamp(int(due_date) / 1000).strftime('%Y-%m-%d')
        except:
            due_date = 'N/A'
    else:
        due_date = 'N/A'


    md = f"##### {name}\n"
    md += "| Field | Value |\n"
    md += "|---|---|\n"
    md += f"| **ID** | `{task_id}` |\n"
    md += f"| **Status** | {status} |\n"
    md += f"| **Priority** | {priority} |\n"
    md += f"| **Client** | {classified_data['client']} |\n"
    md += f"| **Department** | {classified_data['department']} |\n"
    md += f"| **Work Type** | {classified_data['work_type']} |\n"
    md += f"| **Created** | {created_at} |\n"
    md += f"| **Due Date** | {due_date} |\n"
    md += f"> {desc}\n\n"
    return md


def generate_wikipedia(classified_tasks):
    """Builds the full markdown content for the Wikipedia file."""
    
    content = "# WMM Task Wikipedia (Generated from Cached Data)\n\n"
    content += "> This document is generated from archived JSON data because the ClickUp API token is invalid. Classifications are based on heuristics.\n\n"

    tasks_by_dept_client = defaultdict(lambda: defaultdict(list))
    for task_data in classified_tasks:
        task = task_data['task']
        class_data = task_data['classification']
        tasks_by_dept_client[class_data['department']][class_data['client']].append(task)
        
    for dept in sorted(tasks_by_dept_client.keys()):
        content += f"## Department: {dept}\n\n"
        for client in sorted(tasks_by_dept_client[dept].keys()):
            content += f"### Client: {client}\n\n"
            for task in tasks_by_dept_client[dept][client]:
                 content += format_task_for_wikipedia(task, {
                     'client': client,
                     'department': dept,
                     'work_type': classify_work_type(task) # re-classify for this context
                 })
    
    # --- Stats Section ---
    total_tasks = len(classified_tasks)
    clients = set(t['classification']['client'] for t in classified_tasks)
    departments = set(t['classification']['department'] for t in classified_tasks)

    content += "\n---\n\n## Global Statistics\n\n"
    content += f"- **Total Tasks Processed:** {total_tasks}\n"
    content += f"- **Unique Clients Detected:** {len(clients)}\n"
    content += f"- **Departments Covered:** {', '.join(sorted(departments))}\n"


    return content

# --- Main Execution ---

def main():
    print("Starting ClickUp data processing from cached files...")

    # 1. Load all data sources
    data_sources = {key: load_json_file(path) for key, path in INPUT_FILES.items()}
    
    # 2. Consolidate tasks
    all_tasks = get_all_tasks(data_sources)
    if not all_tasks:
        print("No tasks found in clickup_tasks.json or tasks.json. Exiting.")
        return "[SILENT]"

    print(f"Loaded a total of {len(all_tasks)} tasks.")

    # 3. Prepare classification mappers
    client_map = get_client_map(all_tasks)
    folders_data = data_sources.get('folders') # Use the superset

    # 4. Classify all tasks
    classified_tasks = []
    for task in all_tasks:
        client, source = classify_client(task, client_map, folders_data)
        department = classify_department(task)
        work_type = classify_work_type(task)
        
        classified_tasks.append({
            "task": task,
            "classification": {
                "client": client,
                "client_source": source,
                "department": department,
                "work_type": work_type,
            }
        })
    
    print(f"Classification complete.")

    # 5. Generate Wikipedia content
    wikipedia_content = generate_wikipedia(classified_tasks)
    
    # 6. Write the Wikipedia file
    with open(OUTPUT_WIKIPEDIA_PATH, 'w', encoding='utf-8') as f:
        f.write(wikipedia_content)
    print(f"Successfully generated {OUTPUT_WIKIPEDIA_PATH}")

    # 7. Update state file
    processed_lists = set()
    for task in all_tasks:
        if task.get('list', {}).get('id'):
            processed_lists.add(task['list']['id'])

    from datetime import datetime, timezone
    state = {
        "processed_list_ids": list(processed_lists),
        "last_crawl": datetime.now(timezone.utc).isoformat(),
        "api_token_valid": False,
        "api_token_message": "Token failed validation. This run used cached data.",
        "crawl_mode": "cached_run_complete",
        "total_tasks_processed": len(all_tasks)
    }
    if not os.path.exists(os.path.dirname(STATE_FILE_PATH)):
        os.makedirs(os.path.dirname(STATE_FILE_PATH))
    with open(STATE_FILE_PATH, 'w', encoding='utf-8') as f:
        json.dump(state, f, indent=2)
    print(f"State file updated at {STATE_FILE_PATH}")

    # 8. Archive raw files
    if not os.path.exists(ARCHIVE_DIR):
        os.makedirs(ARCHIVE_DIR)
    
    for key, path in INPUT_FILES.items():
        if os.path.exists(path):
            try:
                # Use os.rename for atomic move
                os.rename(path, os.path.join(ARCHIVE_DIR, os.path.basename(path)))
                print(f"Archived {os.path.basename(path)}")
            except OSError as e:
                print(f"Could not archive {os.path.basename(path)}: {e}")


    # Also save this script itself to _scripts for future runs
    scripts_dir = os.path.join(BASE_DIR, '_scripts')
    if not os.path.exists(scripts_dir):
        os.makedirs(scripts_dir)
    
    # Get the content of the current script
    with open(__file__, 'r', encoding='utf-8') as f_script:
        this_script_content = f_script.read()
    
    with open(os.path.join(scripts_dir, 'parse_all_tasks.py'), 'w', encoding='utf-8') as f_dest:
        f_dest.write(this_script_content)
    print(f"Saved this script to {os.path.join(scripts_dir, 'parse_all_tasks.py')} for future use.")

    return f"Successfully generated WMM Task Wikipedia with {len(all_tasks)} tasks."


if __name__ == "__main__":
    result = main()
    print(result)

