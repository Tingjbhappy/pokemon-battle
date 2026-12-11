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
for i, c in enumerate(clean):
    if c in '({[':
        stack.append((c, i))
    elif c in ')}]':
        if not stack:
            print('unexpected close', c, 'at clean pos', i)
            # 映射到原始位置
            orig_pos = 0
            clean_pos = 0
            while clean_pos < i and orig_pos < len(s):
                # 简单近似：找到清理后位置对应的原始位置
                if clean[clean_pos] == s[orig_pos]:
                    clean_pos += 1
                orig_pos += 1
            print('approx original line:', s[:orig_pos].count('\n') + 1)
            break
        o, _ = stack.pop()
        if (o=='(' and c!=')') or (o=='{' and c!='}') or (o=='[' and c!=']'):
            # 找到原始行号
            orig_pos = 0
            clean_pos = 0
            while clean_pos < i and orig_pos < len(s):
                if clean[clean_pos] == s[orig_pos]:
                    clean_pos += 1
                orig_pos += 1
            line = s[:orig_pos].count('\n') + 1
            print('mismatch:', o, c, 'clean pos:', i, 'original line:', line)
            print('context:', repr(s.split('\n')[line-1]))
            break
