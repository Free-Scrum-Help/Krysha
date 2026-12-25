from PIL import Image, ImageDraw, ImageFont; import subprocess, numpy as np
f = lambda q, s: ImageFont.truetype(subprocess.run(['fc-match', '-f', '%{file}', q], capture_output=True, text=True).stdout, s)
im = Image.new('RGB', (512, 112), '#E9E8E2'); d = ImageDraw.Draw(im); d.rounded_rectangle([4, 4, 507, 107], 12, outline='#17171A', width=5); g = f('Fira Sans Condensed:style=SemiBold', 100); t = 'в 1992 КШ'; d.text((256 - d.textlength(t, g) / 2, -8), t, '#17171A', g); im.save('/home/claude/krysha/street/data/plate.webp', quality=85)
