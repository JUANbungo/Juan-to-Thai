"""
Auto-slicer for the 5-pose Male & Female sprite sheets.
Usage:
  1. Save the 2 generated 5-pose sheets from chat as:
       male_5poses_sheet.jpg (or .png)
       female_5poses_sheet.jpg (or .png)
  2. Run: python slice_pose_sheets.py
  3. Outputs 10 transparent PNGs into base_characters/male/ and base_characters/female/!
"""
import os, cv2, numpy as np
from PIL import Image

POSES = ["1_idle", "2_wave_happy", "3_thinking", "4_celebrate", "5_walk_side"]

def remove_bg_floodfill(pil_img, thresh=235):
    rgba = np.array(pil_img.convert("RGBA"))
    h, w = rgba.shape[:2]
    padded = np.full((h + 4, w + 4, 4), 255, dtype=np.uint8)
    padded[2:h+2, 2:w+2] = rgba
    rgb = padded[:, :, :3]
    is_white = np.all(rgb >= thresh, axis=2).astype(np.uint8)
    flood_mask = np.zeros((h + 6, w + 6), dtype=np.uint8)
    cv2.floodFill(is_white, flood_mask, (0, 0), 2)
    bg = (is_white == 2)
    kernel = np.ones((3, 3), np.uint8)
    bg_dilated = cv2.dilate(bg.astype(np.uint8), kernel, iterations=1).astype(bool)
    fringe = bg_dilated & (~bg) & np.all(rgb >= 225, axis=2)
    alpha = padded[:, :, 3].copy()
    alpha[bg] = 0
    alpha[fringe] = 0
    padded[:, :, 3] = alpha
    out = padded[2:h+2, 2:w+2]
    ys, xs = np.where(out[:, :, 3] > 0)
    if len(xs) == 0:
        return Image.fromarray(out, "RGBA")
    return Image.fromarray(out[max(0, ys.min()-4):min(h, ys.max()+5), max(0, xs.min()-4):min(w, xs.max()+5)], "RGBA")

def slice_sheet(sheet_path, gender):
    im = np.array(Image.open(sheet_path).convert("RGB"))
    mask = np.any(im < 238, axis=2).astype(np.uint8) * 255
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    dilated = cv2.dilate(mask, kernel, iterations=1)
    n, _, stats, _ = cv2.connectedComponentsWithStats(dilated, connectivity=8)
    boxes = [stats[i][:4] for i in range(1, n) if stats[i][4] > 3000]
    boxes.sort(key=lambda b: b[0])
    out_dir = os.path.join("base_characters", gender)
    os.makedirs(out_dir, exist_ok=True)
    for idx, (x, y, w, h) in enumerate(boxes):
        name = POSES[idx] if idx < len(POSES) else f"pose_{idx+1}"
        crop = Image.fromarray(im[max(0,y-4):y+h+4, max(0,x-4):x+w+4])
        spr = remove_bg_floodfill(crop)
        out_path = os.path.join(out_dir, f"{gender}_pose_{name}.png")
        spr.save(out_path, "PNG")
        print(f"Saved {out_path} ({spr.size})")

if __name__ == "__main__":
    for gender in ["male", "female"]:
        for ext in [".png", ".jpg", ".jpeg", ".webp"]:
            candidate = f"{gender}_5poses_sheet{ext}"
            if os.path.exists(candidate):
                slice_sheet(candidate, gender)
                break
