"""Create private, filterable review workbook in extract.py's output directory."""
import csv,json,math
from pathlib import Path
from openpyxl import Workbook,load_workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter
root=Path(__file__).resolve().parents[2]
def rows(path):
 with open(path,encoding='utf-8-sig') as f:return list(csv.reader(f))
matrix=rows('matrix.csv')
data=json.loads((root/'practical/cases.json').read_text())
case_rows=[['Case','House','Situation','Question ID','Level','Exercise','Worked steps','Sources']]
for x in data['cases']:
 for q in x['questions']:
  case_rows.append([x['id'],x['title'],x['situation'],q['id'],str(q['level']),q['q'],'\n'.join(q['answer']),', '.join(q['refs'])])
pages=[['PDF page','Section at page start','Blocks','With links','Images','Review status']]
for page in json.loads(Path('layout.json').read_text())['pages']:
 n=page['page']
 items=[r for r in matrix[1:] if r[2]==str(n)]
 pages.append([str(n),items[0][3]+' · '+items[0][4],str(len(items)),str(sum(bool(r[9]) for r in items)),str(len(page['images'])),'पूर्ण समीक्षा बाँकी'])
wb=Workbook()
wb.remove(wb.active)
def sheet(title,table,widths,freeze):
 ws=wb.create_sheet(title)
 ws.freeze_panes=freeze
 ws.sheet_view.showGridLines=False
 for i,width in enumerate(widths,1):ws.column_dimensions[get_column_letter(i)].width=width
 for i,row in enumerate(table,1):
  height=max(sum(max(1,math.ceil(len(line)/(width*.78))) for line in value.split('\n')) for value,width in zip(row,widths))
  ws.row_dimensions[i].height=min(390,20*height+14)
  for j,value in enumerate(row,1):
   cell=ws.cell(i,j,value)
   cell.data_type='s'
   cell.font=Font(name='Nirmala UI',size=11,bold=i==1 or j==1,color='FFFFFF' if i==1 else '142B45')
   cell.fill=PatternFill('solid',fgColor='142B45' if i==1 else ('F8F1E1' if i%2==0 else 'FFFFFF'))
   cell.alignment=Alignment(wrap_text=True,vertical='top')
 ws.auto_filter.ref=ws.dimensions
sheet('Pages',pages,[14,65,12,14,12,30],'B2')
widths=[16,32,10,34,32,18,20,72,25,38,13,40,21,39]
sheet('Source blocks',matrix,widths,'B2')
sheet('Review queue',rows('review-queue.csv'),widths,'B2')
sheet('Practical',case_rows,[14,14,39,17,10,55,75,32],'B2')
sheet('Lessons and exam',rows(root/'dev/study/trace.csv'),[24,22,23,54,64,27,34],'B2')
out='Jyotisha-source-review.xlsx'
wb.save(out)
check=load_workbook(out,read_only=True)
counts=[ws.max_row-1 for ws in check]
assert counts[:2]==[173,4257] and counts[3:]==[600,2381]
print(check.sheetnames,counts)
