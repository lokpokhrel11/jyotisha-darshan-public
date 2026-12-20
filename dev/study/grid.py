"""Locate table boundaries, never reorder Devanagari by glyph position."""
from pathlib import Path
import sys,fitz,json,hashlib
src,root=map(Path,sys.argv[1:])
assert not root.resolve().is_relative_to(Path.cwd())
assert hashlib.sha256(src.read_bytes()).hexdigest()=='aa12309346ba0ace849ea98415f1e5b82a1324bcf8b6c470273f894f495e031b'
doc=fitz.open(src)
grid=[]
for p in doc:
    grid.append([[[cell for cell in r.cells] for r in tb.rows] for tb in p.find_tables(strategy='lines_strict').tables if tb.row_count>1 and tb.col_count>1])
(root/'grid.json').write_text(json.dumps(grid))
print(len(grid),'pages,',sum(map(len,grid)),'candidate tables')
