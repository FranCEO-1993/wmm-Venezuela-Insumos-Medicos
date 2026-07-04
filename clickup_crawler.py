import requests
import json
import os

CLICKUP_API_TOKEN = "pk_57046489_XR59BIM7NLIXA1YC8Q29DYRFC9V5NPPT"
WORKSPACE_ID = "45023444"
STATE_FILE = "_status/clickup_crawler_state.json"
OUTPUT_FILE = "WMM_Task_Wikipedia.md"

def get_headers():
    return {
        "Authorization": CLICKUP_API_TOKEN,
        "Content-Type": "application/json"
    }

def load_state():
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE, "r") as f:
            return json.load(f)
    return {"processed_list_ids": []}

def save_state(state):
    with open(STATE_FILE, "w") as f:
        json.dump(state, f, indent=2)

def get_spaces():
    url = f"https://api.clickup.com/api/v2/team/{WORKSPACE_ID}/space"
    response = requests.get(url, headers=get_headers())
    response.raise_for_status()
    return response.json()["spaces"]

def get_folders(space_id):
    url = f"https://api.clickup.com/api/v2/space/{space_id}/folder"
    response = requests.get(url, headers=get_headers())
    response.raise_for_status()
    return response.json()["folders"]

def get_lists_in_folder(folder_id):
    url = f"https://api.clickup.com/api/v2/folder/{folder_id}/list"
    response = requests.get(url, headers=get_headers())
    response.raise_for_status()
    return response.json()["lists"]

def get_tasks_in_list(list_id):
    url = f"https://api.clickup.com/api/v2/list/{list_id}/task"
    params = {"archived": "false"}
    response = requests.get(url, headers=get_headers(), params=params)
    response.raise_for_status()
    return response.json()["tasks"]

def classify_task(task_name):
    # Basic classification based on WMM_Task_Management_Spec.md
    # This is a simplified version. A more sophisticated approach would use NLP.
    task_name_lower = task_name.lower()
    
    # Domain
    domain = "INT" # Default
    if any(k in task_name_lower for k in ["api", "db", "database", "supabase", "backend"]):
        domain = "DEV"
    elif any(k in task_name_lower for k in ["ui", "ux", "react", "next.js", "tailwind"]):
        domain = "DES"
    elif "ci/cd" in task_name_lower or "vercel" in task_name_lower:
        domain = "DEV" # Should be DevOps, but spec is limited
    elif any(k in task_name_lower for k in ["ad", "ads", "campaign"]):
        domain = "ADS"
    elif "seo" in task_name_lower:
        domain = "SEO"
    elif "email" in task_name_lower or "mail" in task_name_lower:
        domain = "EML"

    # Work Type (simplified)
    work_type = "Task"
    if any(k in task_name_lower for k in ["fix", "bug"]):
        work_type = "Bugfix"
    elif any(k in task_name_lower for k in ["create", "build", "add", "implement"]):
        work_type = "Feature"
    elif any(k in task_name_lower for k in ["refactor", "improve"]):
        work_type = "Refactor"
    elif any(k in task_name_lower for k in ["update", "chore", "maintenance"]):
        work_type = "Chore"

    # Client / Context (Harder to determine without more info)
    client = "WMM"
    if "elevia" in task_name_lower:
        client = "Elevia"
    elif "redsoclub" in task_name_lower:
        client = "Red Social Club"
    elif "eback" in task_name_lower:
        client = "Eback"

    return client, domain, work_type


def main():
    state = load_state()
    processed_lists = set(state.get("processed_list_ids", []))
    all_lists_to_process = []

    try:
        spaces = get_spaces()
        for space in spaces:
            print(f"Found Space: {space['name']}")
            folders = get_folders(space['id'])
            for folder in folders:
                print(f"  Found Folder: {folder['name']}")
                lists = get_lists_in_folder(folder['id'])
                for l in lists:
                    if l['id'] not in processed_lists:
                        all_lists_to_process.append(l)

        if not all_lists_to_process:
            print("No new lists to process. Exiting.")
            return

        # Process one list per run
        list_to_process = all_lists_to_process[0]
        list_id = list_to_process['id']
        list_name = list_to_process['name']
        print(f"\nProcessing List: {list_name} ({list_id})")

        tasks = get_tasks_in_list(list_id)
        
        if not tasks:
            print(f"No tasks found in list {list_name}.")
        else:
            new_content = f"\n\n## List: {list_name}\n\n"
            new_content += "| Task Name | Client | Domain | Work Type | Status |\n"
            new_content += "|---|---|---|---|---|\n"

            for task in tasks:
                client, domain, work_type = classify_task(task['name'])
                status = task['status']['status']
                new_content += f"| {task['name']} | {client} | {domain} | {work_type} | {status} |\n"

            with open(OUTPUT_FILE, "a") as f:
                f.write(new_content)
            print(f"Appended {len(tasks)} tasks to {OUTPUT_FILE}")

        # Update state
        processed_lists.add(list_id)
        state["processed_list_ids"] = list(processed_lists)
        save_state(state)
        print(f"State updated. List {list_id} marked as processed.")

    except requests.exceptions.HTTPError as e:
        if e.response.status_code == 401:
            print("Error: Invalid API token.")
            state["api_token_valid"] = False
            state["api_token_message"] = f"Token failed validation. Status: {e.response.status_code}, Response: {e.response.text}"
            save_state(state)
        else:
            print(f"An HTTP error occurred: {e}")
            print(f"Response: {e.response.text}")
    except Exception as e:
        print(f"An unexpected error occurred: {e}")

if __name__ == "__main__":
    main()
