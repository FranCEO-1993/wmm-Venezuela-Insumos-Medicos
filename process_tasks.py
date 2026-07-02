
import json
from datetime import datetime

def get_custom_field_value(task, field_name):
    for field in task.get('custom_fields', []):
        if field.get('name', '').lower() == field_name.lower():
            if 'value' in field:
                if isinstance(field['value'], list):
                    # Handle multiple selection
                    options = field.get('type_config', {}).get('options', [])
                    selected_options = [opt for opt in options if opt['id'] in field['value']]
                    return ', '.join([opt['name'] for opt in selected_options])
                elif isinstance(field['value'], int) and field.get('type') == 'drop_down':
                    # Handle single selection
                    options = field.get('type_config', {}).get('options', [])
                    for option in options:
                        if option['orderindex'] == field['value']:
                            return option['name']
                    return None
                else:
                    return field['value']
    return None

def classify_task(task, spec):
    title = task.get('name', 'No Title')
    description = task.get('text_content', '')
    campaign_task_type = get_custom_field_value(task, 'Campaign Task Type')
    
    # Client
    client_name = get_custom_field_value(task, 'CLIENT')
    client = client_name if client_name else "WMM"

    # Context
    context = "wmm-hub" # Default
    if client.lower() in ["eback", "elivia", "redsoclub"]:
        context = f"{client.lower()}*"
    elif "app" in title.lower() or (campaign_task_type and "app" in campaign_task_type.lower()):
         context = "wmm-app"
    elif "billing" in title.lower():
        context = "finance-hr"
    elif campaign_task_type:
        if "automation" in campaign_task_type.lower() or "ghl" in campaign_task_type.lower():
            context = "ghl-automations"
        elif "ad" in campaign_task_type.lower() or "campaign" in title.lower():
            context = "influ-campaigns"

    # Domain
    domain = "Project Management" # Default
    if campaign_task_type:
        if "coding" in campaign_task_type.lower() or "bug" in campaign_task_type.lower() or "feat" in campaign_task_type.lower():
            if "app" in campaign_task_type.lower() or "firebase" in campaign_task_type.lower():
                domain = "Backend"
            else:
                domain = "Frontend"
        elif "design" in campaign_task_type.lower():
            domain = "Frontend"
        elif "data" in campaign_task_type.lower() or "database" in campaign_task_type.lower():
            domain = "Data"
        elif "automation" in campaign_task_type.lower() or "ghl" in campaign_task_type.lower():
            domain = "DevOps"

    # Work Type
    work_type = "Chore" # Default
    if campaign_task_type:
        if "feat" in campaign_task_type.lower() or "create" in campaign_task_type.lower():
            work_type = "Feature"
        elif "bug" in campaign_task_type.lower() or "fix" in campaign_task_type.lower():
            work_type = "Bugfix"
        elif "refactor" in campaign_task_type.lower() or "optimization" in campaign_task_type.lower():
            work_type = "Refactor"
        elif "research" in campaign_task_type.lower() or "analysis" in campaign_task_type.lower():
            work_type = "Research"

    return {
        "Client": client,
        "Context": context,
        "Domain": domain,
        "Work Type": work_type,
        "Title": title,
        "Description": description if description else "No description provided."
    }

def main():
    try:
        with open('WMM_Task_Management_Spec.md', 'r') as f:
            spec_content = f.read()
    except FileNotFoundError:
        print("Error: WMM_Task_Management_Spec.md not found.")
        return

    try:
        with open('clickup_tasks.json', 'r') as f:
            data = json.load(f)
            tasks = data.get('tasks', [])
    except (FileNotFoundError, json.JSONDecodeError):
        print("Error: clickup_tasks.json not found or is invalid.")
        return
        
    if not tasks:
        print("[SILENT]")
        return

    classified_tasks = [classify_task(task, spec_content) for task in tasks]
    
    # Assuming the list corresponds to one initiative.
    # The initiative name can be derived from the list name or a common theme.
    # For now, using a generic name.
    initiative_name = "Billing Automation & Campaign Setup"
    client_name = classified_tasks[0]['Client'] if classified_tasks else "WMM"

    markdown_output = f"## Client: {client_name}\n\n"
    markdown_output += f"### Initiative: {initiative_name}\n\n"

    for task in classified_tasks:
        markdown_output += f"#### {task['Title']}\n\n"
        markdown_output += f"-   **Context:** `{task['Context']}`\n"
        markdown_output += f"-   **Domain:** `{task['Domain']}`\n"
        markdown_output += f"-   **Work Type:** `{task['Work Type']}`\n"
        markdown_output += f"-   **Description:** {task['Description']}\n\n"
        
    print(markdown_output)

if __name__ == "__main__":
    main()
