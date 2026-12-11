import os

path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'js', 'ui', 'select-ui.js')
with open(path, 'r', encoding='utf-8') as f:
    s = f.read()

def strip_strings_and_comments(code):
    result = []
    i = 0
    while i < len(code):
        c = code[i]
        if c == '/' and i+1 < len(code):
            if code[i+1] == '/':
                while i < len(code) and code[i] != '\n':
                    i += 1
                continue
            elif code[i+1] == '*':
                i += 2
                while i+1 < len(code) and not (code[i] == '*' and code[i+1] == '/'):
                    i += 1
                i += 2
                continue
        if c in '\"\'':
            quote = c
            i += 1
            while i < len(code):
                if code[i] == '\\\\' and i+1 < len(code):
                    i += 2
                    continue
                if code[i] == quote:
                    i += 1
                    break
                i += 1
            continue
        if c == '`':
            i += 1
            while i < len(code):
                if code[i] == '\\\\' and i+1 < len(code):
                    i += 2
                    continue
                if code[i] == '`':
                    i += 1
                    break
                if code[i] == '$' and i+1 < len(code) and code[i+1] == '{':
                    result.append('{')
                i += 1
            continue
        result.append(c)
        i += 1
    return ''.join(result)

clean = strip_strings_and_comments(s)
stack = []
error = None
for i, c in enumerate(clean):
    if c in '({[':
        stack.append((c, i))
    elif c in ')}]':
        if not stack:
            error = ('unexpected close', c, i)
            break
        o, _ = stack.pop()
        if (o=='(' and c!=')') or (o=='{' and c!='}') or (o=='[' and c!=']'):
            error = ('mismatch', o, c, i)
            break
if not error and stack:
    error = ('unclosed', stack[-1])

if error:
    print('ERROR:', error)
else:
    print('brackets balanced')

# 检查 const SelectUI = { ... }; 结构
start = s.find('const SelectUI = {')
end = s.rfind('window.SelectUI = SelectUI;')
print('object start:', start, 'window export end:', end)
print('total chars:', len(s))
