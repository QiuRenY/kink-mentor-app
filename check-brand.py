import re
with open(r'C:\Users\qiu\.openclaw\workspace\kink-mentor-app\out\index.html', 'r', encoding='utf-8') as f:
    content = f.read()
titles = re.findall(r'<title[^>]*>(.*?)</title>', content)
print('Titles:', titles)
if 'Kink Mentor' in content:
    print('WARNING: Kink Mentor still in build output!')
    idx = content.index('Kink Mentor')
    print('Context:', content[max(0,idx-30):idx+50])
else:
    print('OK: No Kink Mentor in build output')
if 'Whispr' in content:
    print('OK: Whispr branding present')
