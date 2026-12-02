"""Extract and save idle frame 0 from sprite sheet for visual inspection."""
from PIL import Image
import json, os

pmd_dir = r'F:\codebuddy_workspace\pokemon-battle\assets\pmd'
data = json.load(open(os.path.join(pmd_dir, 'sprites.json'), 'r'))

# Check Bulbasaur #1 and Pikachu #25
for pid in [1, 25, 6]:
    key = str(pid)
    entry = data[key]
    img = Image.open(os.path.join(pmd_dir, '%03d.png' % pid)).convert('RGBA')
    
    idle = entry['anims']['idle']
    fw, fh = idle['fw'], idle['fh']
    
    # Extract all 8 direction rows for idle frame 0
    for direction in range(8):
        y = idle['y'] + direction * fh
        frame = img.crop((0, y, fw, y + fh))
        frame.save(r'F:\codebuddy_workspace\pokemon-battle\debug_%03d_idle_dir%d.png' % (pid, direction))
    
    print('#%03d idle: fw=%d fh=%d n=%d, saved 8 directions' % (pid, fw, fh, idle['n']))
