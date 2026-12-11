import os

def check_balance(code):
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
        if c in '"\'':
            q = c
            i += 1
            while i < len(code):
                if code[i] == '\\' and i+1 < len(code):
                    i += 2
                    continue
                if code[i] == q:
                    i += 1
                    break
                i += 1
            continue
        if c == '`':
            i += 1
            while i < len(code):
                if code[i] == '\\' and i+1 < len(code):
                    i += 2
                    continue
                if code[i] == '`':
                    i += 1
                    break
                i += 1
            continue
        result.append(c)
        i += 1
    s = ''.join(result)
    stack = []
    pairs = {'(': ')', '[': ']', '{': '}'}
    for i, c in enumerate(s):
        if c in '({[':
            stack.append((c, i))
        elif c in ')}]':
            if not stack:
                return ('unexpected', c, i)
            o, _ = stack.pop()
            if pairs[o] != c:
                return ('mismatch', o, c, i)
    if stack:
        return ('unclosed', stack[-1])
    return 'ok'

base = r'F:\codebuddy_workspace\pokemon-battle\js'
for root, dirs, files in os.walk(base):
    for f in files:
        if f.endswith('.js'):
            path = os.path.join(root, f)
            code = open(path, encoding='utf-8').read()
            res = check_balance(code)
            print(os.path.relpath(path, base), res)
