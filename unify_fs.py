import os
import shutil
import glob

def log(message):
    print(f"[unify_fs] {message}")

def move_contents(src, dst):
    if not os.path.exists(dst):
        os.makedirs(dst)
    
    for item in glob.glob(os.path.join(src, '*')):
        item_name = os.path.basename(item)
        dst_path = os.path.join(dst, item_name)
        
        # If destination exists and is a directory, recurse
        if os.path.isdir(item) and os.path.isdir(dst_path):
            log(f"Merging directory: {item} -> {dst_path}")
            move_contents(item, dst_path)
        else:
            try:
                shutil.move(item, dst_path)
                log(f"Moved: {item} -> {dst_path}")
            except Exception as e:
                log(f"Error moving {item} to {dst_path}: {e}")

def main():
    base_dir = os.getcwd()
    src_dir = os.path.join(base_dir, 'src')

    # Directories to merge from root into src/
    dirs_to_merge = ['lib', 'components', 'app']
    for d in dirs_to_merge:
        root_path = os.path.join(base_dir, d)
        src_path = os.path.join(src_dir, d)
        if os.path.exists(root_path):
            log(f"--- Merging '{d}' into 'src/{d}' ---")
            move_contents(root_path, src_path)
            try:
                # Remove the now potentially empty root directory
                os.rmdir(root_path)
                log(f"Removed empty root directory: {root_path}")
            except OSError:
                # It might not be empty if some subdirs couldn't be merged
                log(f"Root directory not empty, leaving for manual inspection: {root_path}")
        else:
            log(f"Root directory '{d}' not found, skipping.")

    # Move hooks directory entirely
    hooks_root_path = os.path.join(base_dir, 'hooks')
    hooks_src_path = os.path.join(src_dir, 'hooks')
    if os.path.exists(hooks_root_path):
        log("--- Moving 'hooks' into 'src/hooks' ---")
        try:
            shutil.move(hooks_root_path, hooks_src_path)
            log(f"Moved: {hooks_root_path} -> {hooks_src_path}")
        except Exception as e:
            log(f"Error moving {hooks_root_path}: {e}")

    log("--- File structure unification complete. ---")

if __name__ == "__main__":
    main()
